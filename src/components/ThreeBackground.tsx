import { lazy, Suspense, useEffect, useState } from "react";

type Props = {
  sceneIndex: number;
  scrollProgress: number;
  reducedMotion: boolean;
  finePointer: boolean;
};

type IdleCallback = (deadline: { didTimeout: boolean; timeRemaining: () => number }) => void;
type IdleWindow = Window & {
  requestIdleCallback?: (callback: IdleCallback, options?: { timeout: number }) => number;
  cancelIdleCallback?: (handle: number) => void;
};

const ThreeBackgroundCanvas = lazy(() => import("./ThreeBackgroundCanvas"));

export function ThreeBackground(props: Props) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const idleWindow = window as IdleWindow;
    if (window.innerWidth < 768 || navigator.hardwareConcurrency <= 4) {
      document.body.classList.add("nogl");
      return () => document.body.classList.remove("nogl");
    }

    let cancelled = false;
    let idleHandle: number | undefined;
    let timeoutHandle: number | undefined;
    const mountCanvas = () => {
      if (!cancelled) setEnabled(true);
    };

    if (idleWindow.requestIdleCallback) {
      idleHandle = idleWindow.requestIdleCallback(mountCanvas, { timeout: 1500 });
    } else {
      timeoutHandle = window.setTimeout(mountCanvas, 0);
    }

    return () => {
      cancelled = true;
      if (idleHandle !== undefined) idleWindow.cancelIdleCallback?.(idleHandle);
      if (timeoutHandle !== undefined) window.clearTimeout(timeoutHandle);
    };
  }, []);

  if (!enabled) return null;

  return (
    <Suspense fallback={null}>
      <ThreeBackgroundCanvas {...props} />
    </Suspense>
  );
}
