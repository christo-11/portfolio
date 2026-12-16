import { useCallback, useState } from "react";
import { About } from "./components/About";
import { BootScreen } from "./components/BootScreen";
import { Contact } from "./components/Contact";
import { CursorRing } from "./components/CursorRing";
import { Hero } from "./components/Hero";
import { Journey } from "./components/Journey";
import { LetterboxBars } from "./components/LetterboxBars";
import { Nav } from "./components/Nav";
import { Projects } from "./components/Projects";
import { SceneCounter } from "./components/SceneCounter";
import { Stack } from "./components/Stack";
import { ThreeBackground } from "./components/ThreeBackground";
import { useFinePointer } from "./hooks/useFinePointer";
import { useReducedMotion } from "./hooks/useReducedMotion";
import { useScrollScene } from "./hooks/useScrollScene";

const sceneIds = ["hero", "about", "stack", "projects", "path", "contact"] as const;

export default function App() {
  const [ready, setReady] = useState(false);
  const reducedMotion = useReducedMotion();
  const finePointer = useFinePointer();
  const { activeIndex, progress } = useScrollScene(sceneIds);
  const finishBoot = useCallback(() => setReady(true), []);

  return (
    <div className={`portfolio-app ${ready ? "is-ready" : ""}`}>
      <a className="skip-link" href="#projects">Skip to projects</a>
      <ThreeBackground
        sceneIndex={activeIndex}
        scrollProgress={progress}
        reducedMotion={reducedMotion}
        finePointer={finePointer}
      />
      <div className="scroll-progress" aria-hidden="true" />
      <main className="portfolio-main">
        <Hero ready={ready} />
        <About />
        <Stack />
        <Projects />
        <Journey />
        <Contact />
      </main>
      <Nav activeIndex={activeIndex} />
      <SceneCounter activeIndex={activeIndex} />
      <CursorRing enabled={finePointer && !reducedMotion} />
      <LetterboxBars />
      <BootScreen reducedMotion={reducedMotion} onComplete={finishBoot} />
    </div>
  );
}
