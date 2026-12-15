import { useEffect, useRef, useState } from "react";

const nodes = [
  [54, 84], [98, 52], [144, 78], [188, 46], [236, 82],
  [72, 138], [128, 126], [178, 154], [222, 128], [268, 166],
];

const edges = [
  [0,1],[0,5],[1,2],[1,6],[2,3],[2,6],[2,7],[3,4],[3,8],[4,9],
  [5,6],[6,7],[7,8],[8,9],[4,8],[6,8],
];

export function NeuralHero() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const handleMove = (event: PointerEvent) => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      setActive({
        x: ((event.clientX - rect.left) / rect.width - 0.5) * 10,
        y: ((event.clientY - rect.top) / rect.height - 0.5) * 10,
      });
    };
    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, []);

  return (
    <div ref={ref} className="neural-hero" aria-label="Animated AI data-flow network visualization" role="img">
      <div className="neural-grid" />
      <svg
        viewBox="0 0 320 220"
        style={{ transform: `translate(${active.x}px, ${active.y}px)` }}
        aria-hidden="true"
      >
        <defs>
          <filter id="limeGlow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        {edges.map(([from, to], index) => (
          <g key={`${from}-${to}`}>
            <line x1={nodes[from][0]} y1={nodes[from][1]} x2={nodes[to][0]} y2={nodes[to][1]} stroke="rgba(200,240,0,.22)" strokeWidth="1" />
            <circle r="2.5" fill="#C6F000" filter="url(#limeGlow)">
              <animateMotion dur={`${2.4 + index * 0.12}s`} repeatCount="indefinite" path={`M${nodes[from][0]} ${nodes[from][1]} L${nodes[to][0]} ${nodes[to][1]}`} />
            </circle>
          </g>
        ))}
        {nodes.map(([x, y], index) => (
          <g key={index} className="network-node">
            <circle cx={x} cy={y} r={index === 4 || index === 9 ? 7 : 5} fill="#0A0F2C" stroke={index % 3 === 0 ? "#C6F000" : index % 3 === 1 ? "#22D3EE" : "#EC4899"} strokeWidth="2" />
            <circle cx={x} cy={y} r="1.5" fill="#fff" />
          </g>
        ))}
      </svg>
      <div className="model-readout readout-one"><span>Model</span><strong>Training</strong></div>
      <div className="model-readout readout-two"><span>Vector</span><strong>Index</strong></div>
    </div>
  );
}
