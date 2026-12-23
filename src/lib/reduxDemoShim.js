// Stands in for react-redux when website demos render revu-app components (e.g. FlipCard).
// The website has no Redux store, so selectors read a fixed demo state instead.
const DEMO_STATE = {
  settings: { autoPlayAudio: false },
  users: { profile: null }, // free plan
};

export const useSelector = (selector) => {
  try {
    return selector(DEMO_STATE);
  } catch {
    return undefined;
  }
};
export const useDispatch = () => () => {};
export const useStore = () => ({ getState: () => DEMO_STATE, dispatch: () => {}, subscribe: () => () => {} });
export const Provider = ({ children }) => children;
