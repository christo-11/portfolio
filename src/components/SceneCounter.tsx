const sceneNames = ["Intro", "About", "Stack", "Work", "Path", "Contact"];

export function SceneCounter({ activeIndex }: { activeIndex: number }) {
  const current = String(activeIndex + 1).padStart(2, "0");

  return (
    <aside className="scene-counter" aria-hidden="true">
      <span><strong>{current}</strong> / 06 · {sceneNames[activeIndex]}</span>
    </aside>
  );
}
