import type { CSSProperties, HTMLAttributes } from "react";
import { useReveal } from "../hooks/useReveal";

type RevealProps = HTMLAttributes<HTMLDivElement> & { delay?: number };

export function Reveal({ delay = 0, className = "", style, ...props }: RevealProps) {
  const { ref, isVisible } = useReveal<HTMLDivElement>();
  const revealStyle = { ...style, "--reveal-delay": `${delay}ms` } as CSSProperties;

  return (
    <div
      {...props}
      ref={ref}
      data-reveal=""
      className={`reveal ${isVisible ? "is-visible" : ""} ${className}`.trim()}
      style={revealStyle}
    />
  );
}
