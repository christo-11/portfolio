import type { CSSProperties } from "react";
import type { Project } from "../data/projects";

type Props = { project: Project };

export function ProjectArt({ project }: Props) {
  const kind = project.category === "RAG" ? "rag" : project.category === "AI/ML" ? "ml" : "web";
  const label = `${project.category} project artwork for ${project.title}`;

  if (kind === "ml") {
    return (
      <svg viewBox="0 0 320 200" role="img" aria-label={label}>
          <g fill="#c6f000" opacity=".85">
            {Array.from({ length: 9 }, (_, index) => {
              const y = 60 + (index * 37 % 70);
              return <rect className="bar-ml" style={{ "--i": index } as CSSProperties} key={index} x={34 + index * 30} y={y} width="16" height={150 - y} rx="4" />;
            })}
          </g>
          <path className="draw-line" d="M20 150C80 60 140 130 200 70S295 50 305 38" stroke="#22d3ee" fill="none" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === "rag") {
    return (
      <svg viewBox="0 0 320 200" role="img" aria-label={label}>
          <g fill="none" stroke="#22d3ee" strokeWidth="2">
            <path className="rag-dash" d="M80 58L132 92M80 100L130 100M80 142L132 108M192 100L232 100" />
          </g>
          <g fill="rgba(255,255,255,.14)" stroke="#fff" strokeOpacity=".5">
            {[40, 82, 124].map((y) => <rect key={y} x="22" y={y} width="58" height="36" rx="6" />)}
          </g>
          <circle className="rag-pulse" cx="160" cy="100" r="28" fill="#c6f000" opacity=".9" />
          <rect x="232" y="66" width="68" height="68" rx="10" fill="rgba(255,255,255,.14)" stroke="#c6f000" />
          <g fill="#fff" opacity=".7">
            <rect x="242" y="80" width="48" height="5" rx="2" />
            <rect x="242" y="94" width="38" height="5" rx="2" />
            <rect x="242" y="108" width="44" height="5" rx="2" />
          </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 200" role="img" aria-label={label}>
        <rect x="28" y="26" width="264" height="148" rx="12" fill="rgba(5,7,26,.55)" stroke="#fff" strokeOpacity=".45" />
        <g>
          <circle cx="46" cy="44" r="4" fill="#ff5f57" />
          <circle cx="60" cy="44" r="4" fill="#febc2e" />
          <circle cx="74" cy="44" r="4" fill="#28c840" />
        </g>
        <g fill="#c6f000">
          {[
            [44, 62, 70, 40],
            [122, 62, 70, 40],
            [200, 62, 76, 40],
            [44, 112, 110, 48],
            [164, 112, 112, 48],
          ].map(([x, y, width, height], index) => (
            <rect className="web-shimmer" style={{ "--i": index } as CSSProperties} key={index} x={x} y={y} width={width} height={height} rx="8" opacity=".75" />
          ))}
        </g>
    </svg>
  );
}
