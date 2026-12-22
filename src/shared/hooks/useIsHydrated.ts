import { useSyncExternalStore } from "react";

const subscribeNoop = () => () => {};

/** `false` during the server render and hydration, `true` right after. */
export const useIsHydrated = (): boolean =>
  useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
