import { createSignal, onSettled } from "solid-js";
import { isServer } from "@solidjs/web";

const [windowSize, setWindowSize] = createSignal({ width: 0, height: 0 });

function setWindowSizeHandler() {
  setWindowSize({ width: window.innerWidth, height: window.innerHeight });
}

export function useWindowSize() {
  if (isServer) return windowSize;

  onSettled(() => {
    setWindowSizeHandler();
    window.addEventListener("resize", setWindowSizeHandler, { passive: true });
    return () => window.removeEventListener("resize", setWindowSizeHandler);
  });

  return windowSize;
}

export function useClickOutside(
  ref: () => HTMLElement | undefined,
  handler: (e: MouseEvent) => void,
) {
  onSettled(() => {
    const listener = (e: MouseEvent) => {
      if (!ref() || ref()!.contains(e.target as Node)) return;
      handler(e);
    };
    document.addEventListener("mousedown", listener);
    return () => document.removeEventListener("mousedown", listener);
  });
}
