import React, { useEffect } from "react";
import Navbar from "./components/layout/Navbar";
import Background from "./context/Background";
import Hero from "./components/sections/Hero";
import HowItWorks from "./components/sections/HowItWorks";
import SRSExplanation from "./components/sections/SRSExplanation";
import Features from "./components/sections/Features";
import Pricing from "./components/sections/Pricing";
import DeckMarketplace from "./components/sections/DeckMarketplace";
import FinalCTA from "./components/sections/FinalCTA";
import Footer from "./components/layout/Footer";
import ScrollToTop from "./components/ui/ScrollToTop";
// hero ok, navbar - not sticky, features - ok, finalcta ok, footer ok
// how it works - to do, deck marketplace - to do
// authmodal - to do, pricemodal - to do
// pricing - ok for now (copywrite when we have those premium features)
export default function App() {
  // Links from other pages (/#pricing) load before the sections exist, so scroll once they do.
  // Instant, not smooth: the browser then holds our place when the deck list loads above.
  useEffect(() => {
    document
      .getElementById(window.location.hash.slice(1))
      ?.scrollIntoView({ behavior: "instant" });
  }, []);

  return (
    <div className="min-h-screen">
      <Background>
        <Navbar />
        <main>
          <Hero />
          <HowItWorks />
          <SRSExplanation />
          <Features />
          <DeckMarketplace />
          <Pricing />
          <FinalCTA />
        </main>
        <Footer />
        <ScrollToTop />
      </Background>
    </div>
  );
}
