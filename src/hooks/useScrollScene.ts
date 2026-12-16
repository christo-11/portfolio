import { useEffect, useState } from "react";

export function useScrollScene(sceneIds: readonly string[]) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const scrollProgress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
        setProgress(scrollProgress);
        document.documentElement.style.setProperty("--scroll-progress", String(scrollProgress));

        const viewportCenter = window.innerHeight / 2;
        let closestIndex = 0;
        let closestDistance = Number.POSITIVE_INFINITY;
        sceneIds.forEach((id, index) => {
          const scene = document.getElementById(id);
          if (!scene) return;
          const bounds = scene.getBoundingClientRect();
          const distance = Math.abs(bounds.top + bounds.height / 2 - viewportCenter);
          if (distance < closestDistance) {
            closestIndex = index;
            closestDistance = distance;
          }
        });
        setActiveIndex((previous) => previous === closestIndex ? previous : closestIndex);
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.documentElement.style.removeProperty("--scroll-progress");
    };
  }, [sceneIds]);

  return { activeIndex, progress };
}
