import { act, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ThreeBackground } from "../components/ThreeBackground";

const originalWidth = Object.getOwnPropertyDescriptor(window, "innerWidth");
const originalHardwareConcurrency = Object.getOwnPropertyDescriptor(navigator, "hardwareConcurrency");
const originalRequestIdleCallback = Object.getOwnPropertyDescriptor(window, "requestIdleCallback");
const originalCancelIdleCallback = Object.getOwnPropertyDescriptor(window, "cancelIdleCallback");

afterEach(() => {
  for (const [target, key, descriptor] of [
    [window, "innerWidth", originalWidth],
    [navigator, "hardwareConcurrency", originalHardwareConcurrency],
    [window, "requestIdleCallback", originalRequestIdleCallback],
    [window, "cancelIdleCallback", originalCancelIdleCallback],
  ] as const) {
    if (descriptor) Object.defineProperty(target, key, descriptor);
    else Reflect.deleteProperty(target, key);
  }
  document.body.classList.remove("nogl");
  vi.useRealTimers();
});

function setDevice(width: number, hardwareConcurrency: number) {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
  Object.defineProperty(navigator, "hardwareConcurrency", { configurable: true, value: hardwareConcurrency });
}

const props = { sceneIndex: 0, scrollProgress: 0, reducedMotion: false, finePointer: true };

describe("Three.js background loading", () => {
  it.each([
    ["small viewport", 767, 8],
    ["low-core device", 1024, 4],
  ])("uses the CSS background and skips Three.js on a %s", async (_label, width, cores) => {
    setDevice(width, cores);
    const requestIdleCallback = vi.fn();
    Object.defineProperty(window, "requestIdleCallback", { configurable: true, value: requestIdleCallback });

    render(<ThreeBackground {...props} />);

    await waitFor(() => expect(document.body).toHaveClass("nogl"));
    expect(requestIdleCallback).not.toHaveBeenCalled();
    expect(document.querySelector("#gl")).not.toBeInTheDocument();
  });

  it("waits for idle time before mounting the WebGL canvas", async () => {
    setDevice(1024, 8);
    let runWhenIdle: (() => void) | undefined;
    Object.defineProperty(window, "requestIdleCallback", {
      configurable: true,
      value: vi.fn((callback: () => void) => {
        runWhenIdle = callback;
        return 1;
      }),
    });

    render(<ThreeBackground {...props} />);
    await waitFor(() => expect(window.requestIdleCallback).toHaveBeenCalledOnce());
    expect(document.querySelector("#gl")).not.toBeInTheDocument();

    act(() => runWhenIdle?.());
    await waitFor(() => expect(document.querySelector("#gl")).toBeInTheDocument());
  });
});
