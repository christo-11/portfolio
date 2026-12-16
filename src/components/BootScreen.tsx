import { useCallback, useEffect, useRef, useState } from "react";

const bootLines = [
  "> initializing neural core…",
  "> loading models: xgboost · catboost · faiss",
  "> mounting full-stack runtime",
  "> access granted",
];

type BootScreenProps = {
  reducedMotion: boolean;
  onComplete: () => void;
};

export function BootScreen({ reducedMotion, onComplete }: BootScreenProps) {
  const [lines, setLines] = useState<string[]>([]);
  const [finished, setFinished] = useState(reducedMotion);
  const finishedRef = useRef(false);
  const timerRef = useRef<number | undefined>(undefined);
  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (timerRef.current !== undefined) window.clearTimeout(timerRef.current);
    setFinished(true);
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    if (reducedMotion) {
      finish();
      return;
    }

    let cancelled = false;
    let completed = false;
    timerRef.current = window.setTimeout(() => {
      completed = true;
      finish();
    }, 4500);
    const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

    const typeLines = async () => {
      for (let index = 0; index < bootLines.length; index += 1) {
        if (cancelled || completed || finishedRef.current) return;
        const line = bootLines[index];
        for (let position = 1; position <= line.length; position += 1) {
          if (cancelled || completed || finishedRef.current) return;
          const current = line.slice(0, position);
          setLines((previous) => {
            const next = [...previous];
            next[index] = current;
            return next;
          });
          await wait(14);
        }
        await wait(140);
      }
    };

    void typeLines();
    return () => {
      cancelled = true;
      if (timerRef.current !== undefined) window.clearTimeout(timerRef.current);
    };
  }, [finish, reducedMotion]);

  return (
    <button
      type="button"
      className={`boot-screen ${finished ? "is-hidden" : ""}`}
      onClick={finish}
      aria-label="Skip intro animation"
      aria-hidden={finished}
      tabIndex={finished ? -1 : 0}
    >
      <span className="boot-screen__lines" aria-live="polite">
        {lines.map((line, index) => <span className="boot-screen__line" key={index}>{line}</span>)}
      </span>
      <span className="boot-screen__skip" aria-hidden="true">CLICK TO SKIP</span>
    </button>
  );
}
