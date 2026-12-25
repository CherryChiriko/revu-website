// Uploads the official decks in ./decks to Supabase, once, as public decks owned by the
// official Revu account. Learners don't get copies: their deck links to these cards and keeps
// its own progress. Run revu-app/sql/shared_decks_migration.sql and
// part_of_speech_migration.sql and hidden_official_decks_migration.sql first.
//
// Usage (from revu-website/):
//   node --env-file=.env scripts/seed-decks.mjs <official-user-uuid> [--dry-run] [--only=HSK1,HSK2] [--replace]
//
// Needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (VITE_-prefixed names are accepted too).
// Re-running is safe: a deck the official account already has (same name) is skipped.
// --replace uploads it again, then deletes the old one and publishes the new one, unless a learner already uses it
// (deleting its cards would delete their progress).
//
// Folder layout: decks/<Name>/<Name>.csv plus decks/<Name>/audio/*.mp3
//   English_A1-B2: Word, Part of speech, French, Audio, Tags -> standard deck (cards_a), back = French
//   English_C1: Word, Part of speech, Definition, Example, Audio, Tags -> standard deck (cards_a)
//   HSK*:      Simplified, Traditional, Pinyin, Part of speech, Meaning, Audio, Tags -> character deck (cards_c)
//   HSK*_Pinyin: Word, Pinyin, Audio (in the HSK* folder), Tags -> standard deck (cards_a), back = pinyin
//   JLPT_*:    Word, Reading, Part of speech, Meaning, Tags -> character deck (cards_c)
//   Hiragana, Katakana: Kana, Romaji, Tags -> character deck (cards_c), kept in order
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const args = process.argv.slice(2);
const ownerId = args.find((a) => !a.startsWith("--"));
const dryRun = args.includes("--dry-run");
const replace = args.includes("--replace");
const only = args.find((a) => a.startsWith("--only="))?.slice(7).split(",");

const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;
if (!ownerId || !/^[0-9a-f-]{36}$/i.test(ownerId)) {
  console.error("Give the official account's user id: node --env-file=.env scripts/seed-decks.mjs <uuid>");
  process.exit(1);
}
if (!dryRun && (!url || !key)) {
  console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const DECKS_DIR = path.resolve("decks");
const BUCKET = "card-audio";

const DECK_INFO = {
  English_A1: { language: "English", description: "Essential English vocabulary for beginners, with French translations (CEFR A1)." },
  English_A2: { language: "English", description: "Everyday English vocabulary, elementary level, with French translations (CEFR A2)." },
  English_B1: { language: "English", description: "Intermediate English vocabulary, with French translations (CEFR B1)." },
  English_B2: { language: "English", description: "Upper-intermediate English vocabulary, with French translations (CEFR B2)." },
  English_C1: { language: "English", description: "Advanced English vocabulary (CEFR C1)." },
  HSK1: { language: "Chinese", description: "All HSK 1 words with pinyin, meanings and audio." },
  HSK2: { language: "Chinese", description: "All HSK 2 words with pinyin, meanings and audio." },
  HSK3: { language: "Chinese", description: "All HSK 3 words with pinyin, meanings and audio." },
  HSK4: { language: "Chinese", description: "All HSK 4 words with pinyin, meanings and audio." },
  HSK1_Pinyin: { language: "Chinese", description: "Read all HSK 1 words: see the characters, type the pinyin with tone marks or numbers." },
  HSK2_Pinyin: { language: "Chinese", description: "Read all HSK 2 words: see the characters, type the pinyin with tone marks or numbers." },
  HSK3_Pinyin: { language: "Chinese", description: "Read all HSK 3 words: see the characters, type the pinyin with tone marks or numbers." },
  HSK4_Pinyin: { language: "Chinese", description: "Read all HSK 4 words: see the characters, type the pinyin with tone marks or numbers." },
  JLPT_N5: { language: "Japanese", description: "Essential Japanese vocabulary for JLPT N5, with readings and meanings." },
  JLPT_N4: { language: "Japanese", description: "Elementary Japanese vocabulary for JLPT N4, with readings and meanings." },
  JLPT_N3: { language: "Japanese", description: "Intermediate Japanese vocabulary for JLPT N3, with readings and meanings." },
  Hiragana: { language: "Japanese", description: "All hiragana, from あ to ぴょ, with their romaji." },
  Katakana: { language: "Japanese", description: "All katakana, from ア to ピョ, with their romaji." },
};

// Minimal RFC 4180 CSV parser (quoted fields, escaped quotes, newlines in quotes).
function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  text = text.replace(/^﻿/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((f) => f !== "")) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f !== "")) rows.push(row);
  const [header, ...body] = rows;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

const isCharacterRow = (row) => "Simplified" in row || "Reading" in row || "Kana" in row;

function toCard(row, isChar) {
  if (row.Kana) return { front: row.Kana, reading: null, back: row.Romaji };
  if (row.Reading) {
    return {
      front: row.Word,
      // Repeating a word written in kana would show the answer
      reading: row.Reading === row.Word ? null : row.Reading,
      back: row.Meaning,
      part_of_speech: row["Part of speech"] || null,
    };
  }
  if (row.Pinyin && !isChar) return { front: row.Word, back: row.Pinyin };
  if (isChar) {
    const tones = row.Pinyin ? tonesOf(row.Pinyin) : null;
    return {
      front: row.Simplified,
      reading: row.Pinyin || null,
      back: row.Meaning || null,
      part_of_speech: row["Part of speech"] || null,
      tones,
      strokeColors: tones?.map((tone) => TONE_COLORS[tone]) ?? null,
    };
  }
  if (row.French) return { front: row.Word, back: row.French };
  const pos = row["Part of speech"];
  const def = row.Definition;
  const back = def ? (pos ? `(${pos}) ${def}` : def) : pos || null;
  return { front: row.Word, back };
}

// Tone numbers and stroke colours, same values as revu-app's generateReading.js
const TONE_MARKS = ["\u0304", "\u0301", "\u030c", "\u0300"];
const TONE_COLORS = ["gray", "red", "green", "blue", "purple"];
const tonesOf = (reading) =>
  reading.trim().split(/\s+/).map((syllable) => {
    const mark = [...syllable.normalize("NFD")].find((ch) => TONE_MARKS.includes(ch));
    return mark ? TONE_MARKS.indexOf(mark) + 1 : 0;
  });

// The CSVs are alphabetical. Mix them (same order on every run) so learners, and free users
// who get the first 200 cards, don't study only words starting with A, B and C.
function shuffled(items, seedText) {
  let seed = [...seedText].reduce((h, ch) => (Math.imul(h, 31) + ch.codePointAt(0)) >>> 0, 7);
  const random = () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let x = Math.imul(seed ^ (seed >>> 15), seed | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const supabase = dryRun ? null : createClient(url, key, { auth: { persistSession: false } });

async function uploadAudio(deckName, dir, file) {
  if (!file) return null;
  const local = path.join(dir, file);
  if (!fs.existsSync(local)) return null;
  const storagePath = `${ownerId}/official/${deckName}/${path.basename(file)}`;
  if (dryRun) return storagePath;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, fs.readFileSync(local), { contentType: "audio/mpeg", upsert: true });
  if (error) throw new Error(`audio ${file}: ${error.message}`);
  return supabase.storage.from(BUCKET).getPublicUrl(storagePath).data.publicUrl;
}

async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}

async function deleteDecks(deckName, ids) {
  if (!ids.length) return;
  const { error } = await supabase.from("decks").delete().in("id", ids);
  if (error) throw new Error(`${deckName} cleanup: ${error.message}`);
}

async function assertUnused(deckName, ids) {
  if (!ids.length) return;
  const { count, error } = await supabase
    .from("decks").select("id", { count: "exact", head: true }).in("source_deck_id", ids);
  if (error) throw new Error(`${deckName}: ${error.message}`);
  if (count) throw new Error(`${deckName}: ${count} learner(s) use this deck, not replaced`);
}

async function seedDeck(name) {
  const dir = path.join(DECKS_DIR, name);
  const csv = fs.readdirSync(dir).find((f) => f.toLowerCase().endsWith(".csv"));
  if (!csv) return console.warn(`- ${name}: no CSV, skipped`);
  const parsed = parseCsv(fs.readFileSync(path.join(dir, csv), "utf8"));
  const rows = "Kana" in parsed[0] ? parsed : shuffled(parsed, name); // あ い う え お stay together
  const isChar = isCharacterRow(rows[0]);
  const info = DECK_INFO[name] ?? { language: isChar ? "Chinese" : "English", description: null };
  const deckName = name.replace(/_/g, " ");
  // Names are unique per account, so a replacement is built under this name first
  const tempName = `${deckName} (new)`;

  let oldIds = [];
  let hidden = false; // a replaced deck stays off the owner's profile if it was removed from it
  if (!dryRun) {
    const { data: existing, error } = await supabase
      .from("decks").select("id, is_public, hidden_by_owner").eq("user_id", ownerId).in("name", [deckName, tempName]).eq("is_official", true);
    if (error) throw new Error(`${deckName}: ${error.message}`);
    // Left unpublished by a run that failed halfway: start it again
    await deleteDecks(deckName, existing.filter((d) => !d.is_public).map((d) => d.id));
    oldIds = existing.filter((d) => d.is_public).map((d) => d.id);
    hidden = existing.some((d) => d.is_public && d.hidden_by_owner);
    if (oldIds.length && !replace) return console.log(`- ${deckName}: already uploaded (${oldIds}), skipped`);
    await assertUnused(deckName, oldIds);
  }

  const cards = rows.map((r) => toCard(r, isChar)).filter((c) => c.front);
  console.log(`- ${deckName}: ${cards.length} cards, ${isChar ? "character" : "standard"} deck, uploading audio…`);
  const audio = await mapLimit(rows, 8, (r) => uploadAudio(name, dir, r.Audio));
  const withAudio = rows
    .map((r, i) => ({ card: toCard(r, isChar), audioUrl: audio[i] }))
    .filter((x) => x.card.front)
    .map((x) => ({ ...x.card, audioUrl: x.audioUrl }));

  if (dryRun) return console.log(`  dry run: first card`, withAudio[0]);

  const { data: deck, error: deckErr } = await supabase
    .from("decks")
    .insert({
      user_id: ownerId,
      name: oldIds.length ? tempName : deckName,
      description: info.description,
      language: info.language,
      study_mode: isChar ? "C" : "A",
      tags: [rows[0].Tags].filter(Boolean),
      cards_count: withAudio.length,
      new_count: withAudio.length,
      active_cards_count: withAudio.length,
      due_count: 0, waiting_count: 0, mastered_count: 0, suspended_count: 0,
      familiar_count: 0, solid_count: 0,
      status: "learning",
      is_official: true, // needs revu-app/sql/shared_decks_migration.sql
      is_public: false, // published below, once the cards are in
      hidden_by_owner: hidden, // needs revu-app/sql/hidden_official_decks_migration.sql
    })
    .select("id")
    .single();
  if (deckErr) throw new Error(`${deckName}: ${deckErr.message}`);

  const table = isChar ? "cards_c" : "cards_a";
  const base = Date.now();
  for (let i = 0; i < withAudio.length; i += 200) {
    // created_at 1 ms apart: the app shows and unlocks cards in created_at order
    const chunk = withAudio.slice(i, i + 200).map((c, k) => ({
      ...c,
      deck_id: deck.id,
      created_at: new Date(base + i + k).toISOString(),
    }));
    const { error } = await supabase.from(table).insert(chunk);
    if (error) throw new Error(`${deckName} cards: ${error.message}`);
  }
  if (oldIds.length) {
    await assertUnused(deckName, oldIds); // someone may have imported it during the upload
    await deleteDecks(deckName, oldIds);
    console.log(`  removed the old version (${oldIds})`);
  }
  const { error: pubErr } = await supabase
    .from("decks").update({ name: deckName, is_public: true }).eq("id", deck.id);
  if (pubErr) throw new Error(`${deckName} publish: ${pubErr.message}`);
  console.log(`  published as ${deck.id}`);
}

const names = fs
  .readdirSync(DECKS_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory() && (!only || only.includes(d.name)))
  .map((d) => d.name);

for (const name of names) {
  try {
    await seedDeck(name);
  } catch (e) {
    console.error(`! ${e.message}`);
    process.exitCode = 1;
  }
}
