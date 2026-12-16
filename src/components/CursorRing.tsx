import { useEffect, useRef } from "react";

export function CursorRing({ enabled }: { enabled: boolean }) {
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring || !enabled) return;

    document.body.classList.add("has-fine-pointer");
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    let frame = 0;

    const move = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
    };
    const hover = (event: PointerEvent) => {
      if (!(event.target instanceof Element)) return;
      ring.classList.toggle("is-large", Boolean(event.target.closest("a, button, .project-card")));
    };
    const magnet = (event: PointerEvent) => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLElement>(".button");
      if (!button) return;
      const bounds = button.getBoundingClientRect();
      const offsetX = (event.clientX - (bounds.left + bounds.width / 2)) * 0.12;
      const offsetY = (event.clientY - (bounds.top + bounds.height / 2)) * 0.12;
      button.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
    };
    const resetMagnet = (event: PointerEvent) => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLElement>(".button");
      if (button && (!(event.relatedTarget instanceof Node) || !button.contains(event.relatedTarget))) {
        button.style.transform = "";
      }
    };
    const animate = () => {
      x += (targetX - x) * 0.2;
      y += (targetY - y) * 0.2;
      ring.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      frame = requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", hover);
    document.addEventListener("pointermove", magnet, { passive: true });
    document.addEventListener("pointerout", resetMagnet);
    frame = requestAnimationFrame(animate);
    return () => {
      document.body.classList.remove("has-fine-pointer");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", hover);
      document.removeEventListener("pointermove", magnet);
      document.removeEventListener("pointerout", resetMagnet);
      cancelAnimationFrame(frame);
    };
  }, [enabled]);

  return <div ref={ringRef} className="cursor-ring" aria-hidden="true" />;
}
