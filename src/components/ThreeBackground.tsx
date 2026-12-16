import { useEffect, useRef, useState } from "react";

type Props = {
  sceneIndex: number;
  scrollProgress: number;
  reducedMotion: boolean;
  finePointer: boolean;
};

const targets = [
  { x: 2.5, y: 0, scale: 1.15, color: 0xc6f000 },
  { x: -2.7, y: 0.3, scale: 1, color: 0x22d3ee },
  { x: 2.7, y: -0.3, scale: 0.9, color: 0xec4899 },
  { x: 0, y: 2.5, scale: 0.55, color: 0x7c3aed },
  { x: -2.6, y: -0.3, scale: 1, color: 0xc6f000 },
  { x: 0, y: 0, scale: 1.5, color: 0x22d3ee },
];

export function ThreeBackground({ sceneIndex, scrollProgress, reducedMotion, finePointer }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ sceneIndex, scrollProgress, reducedMotion, finePointer });
  const [smallScreen, setSmallScreen] = useState(() => typeof window !== "undefined" && window.innerWidth < 720);

  stateRef.current = { sceneIndex, scrollProgress, reducedMotion, finePointer };

  useEffect(() => {
    let cancelled = false;
    let frame = 0;
    let resizeTimer = 0;
    let failed = false;
    let rendererDisposed = false;
    let removeListeners = () => {};
    let disposeResources: (() => void) | undefined;
    let renderer: import("three").WebGLRenderer | undefined;
    let scene: import("three").Scene | undefined;
    const canvas = canvasRef.current;

    const disposeRenderer = () => {
      if (!renderer || rendererDisposed) return;
      rendererDisposed = true;
      renderer.dispose();
    };
    const fail = () => {
      if (cancelled || failed) return;
      failed = true;
      document.body.classList.add("nogl");
      cancelAnimationFrame(frame);
      frame = 0;
      removeListeners();
      disposeResources?.();
      disposeRenderer();
    };

    const initialize = async () => {
      if (!canvas) return;
      try {
        const THREE = await import("three");
        if (cancelled) return;
        if (!window.WebGLRenderingContext && !window.WebGL2RenderingContext) {
          fail();
          return;
        }

        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: !smallScreen,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, smallScreen ? 1.5 : 2));
        renderer.setClearColor(0x000000, 0);

        scene = new THREE.Scene();
        let resourcesDisposed = false;
        disposeResources = () => {
          if (resourcesDisposed) return;
          resourcesDisposed = true;
          scene?.traverse((object) => {
            if ("geometry" in object && object.geometry instanceof THREE.BufferGeometry) object.geometry.dispose();
            if ("material" in object) {
              const materials = Array.isArray(object.material) ? object.material : [object.material];
              materials.forEach((material) => {
                if (material instanceof THREE.Material) material.dispose();
              });
            }
          });
          scene?.clear();
        };
        const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
        camera.position.z = 8;
        const coreGroup = new THREE.Group();
        const networkGroup = new THREE.Group();
        scene.add(coreGroup);
        coreGroup.add(networkGroup);

        const core = new THREE.Mesh(
          new THREE.IcosahedronGeometry(1.5, 1),
          new THREE.MeshBasicMaterial({ color: 0xc6f000, wireframe: true, transparent: true, opacity: 0.5 })
        );
        const innerCore = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.85, 0),
          new THREE.MeshBasicMaterial({ color: 0x7c3aed, wireframe: true, transparent: true, opacity: 0.85 })
        );
        coreGroup.add(core, innerCore);

        const nodeCount = smallScreen ? 46 : 74;
        const nodePositions: import("three").Vector3[] = [];
        for (let index = 0; index < nodeCount; index += 1) {
          const vertical = Math.random() * 2 - 1;
          const angle = Math.random() * Math.PI * 2;
          const radius = 2.3 + Math.random() * 1.1;
          const horizontal = Math.sqrt(1 - vertical * vertical);
          nodePositions.push(new THREE.Vector3(
            radius * horizontal * Math.cos(angle),
            radius * vertical,
            radius * horizontal * Math.sin(angle)
          ));
        }

        const lineVertices: number[] = [];
        for (let first = 0; first < nodePositions.length; first += 1) {
          for (let second = first + 1; second < nodePositions.length; second += 1) {
            if (nodePositions[first].distanceTo(nodePositions[second]) < 1.55) {
              lineVertices.push(
                nodePositions[first].x, nodePositions[first].y, nodePositions[first].z,
                nodePositions[second].x, nodePositions[second].y, nodePositions[second].z
              );
            }
          }
        }
        const lineGeometry = new THREE.BufferGeometry();
        lineGeometry.setAttribute("position", new THREE.Float32BufferAttribute(lineVertices, 3));
        const lines = new THREE.LineSegments(
          lineGeometry,
          new THREE.LineBasicMaterial({
            color: 0x22d3ee,
            transparent: true,
            opacity: 0.28,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        const nodes = new THREE.Points(
          new THREE.BufferGeometry().setFromPoints(nodePositions),
          new THREE.PointsMaterial({
            color: 0xc6f000,
            size: 0.1,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        networkGroup.add(lines, nodes);

        const dustCount = smallScreen ? 650 : 1500;
        const dustPositions = new Float32Array(dustCount * 3);
        const dustColors = new Float32Array(dustCount * 3);
        const palette = [
          [0.78, 0.94, 0],
          [0.13, 0.83, 0.93],
          [0.49, 0.23, 0.93],
          [0.93, 0.28, 0.6],
        ];
        for (let index = 0; index < dustCount; index += 1) {
          const radius = 6 + Math.random() * 24;
          const vertical = Math.random() * 2 - 1;
          const angle = Math.random() * Math.PI * 2;
          const horizontal = Math.sqrt(1 - vertical * vertical);
          const offset = index * 3;
          dustPositions.set([
            radius * horizontal * Math.cos(angle),
            radius * vertical * 0.7,
            radius * horizontal * Math.sin(angle),
          ], offset);
          dustColors.set(palette[Math.floor(Math.random() * palette.length)], offset);
        }
        const dustGeometry = new THREE.BufferGeometry();
        dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
        dustGeometry.setAttribute("color", new THREE.BufferAttribute(dustColors, 3));
        const dust = new THREE.Points(
          dustGeometry,
          new THREE.PointsMaterial({
            size: 0.055,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        scene.add(dust);

        const sceneColors = targets.map((target) => new THREE.Color(target.color));
        const currentColor = sceneColors[0].clone();
        let groupX = 0;
        let groupY = 0;
        let groupScale = 1;
        let mouseX = 0;
        let mouseY = 0;
        let targetMouseX = 0;
        let targetMouseY = 0;
        let elapsed = 0;
        let lastFrameTime = 0;

        const resize = () => {
          if (!renderer) return;
          renderer.setSize(window.innerWidth, window.innerHeight, false);
          camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
          camera.updateProjectionMatrix();
        };
        const onResize = () => {
          window.clearTimeout(resizeTimer);
          resizeTimer = window.setTimeout(() => {
            resize();
            setSmallScreen(window.innerWidth < 720);
          }, 120);
        };
        const onPointerMove = (event: PointerEvent) => {
          if (!stateRef.current.finePointer || stateRef.current.reducedMotion) return;
          targetMouseX = (event.clientX / window.innerWidth) * 2 - 1;
          targetMouseY = (event.clientY / window.innerHeight) * 2 - 1;
        };
        const render = (now: number) => {
          if (!renderer || !scene) return;
          frame = requestAnimationFrame(render);
          elapsed += Math.min((now - (lastFrameTime || now)) / 1000, 0.05);
          lastFrameTime = now;
          mouseX += (targetMouseX - mouseX) * 0.03;
          mouseY += (targetMouseY - mouseY) * 0.03;
          const state = stateRef.current;
          const target = targets[state.sceneIndex] ?? targets[0];
          const touch = window.innerWidth < 720;
          const targetX = touch ? 0 : target.x;
          const targetY = touch ? (state.sceneIndex === 5 ? 0 : 1.9) : target.y;
          const targetScale = target.scale * (touch ? 0.7 : 1);
          groupX += (targetX - groupX) * 0.05;
          groupY += (targetY - groupY) * 0.05;
          groupScale += (targetScale - groupScale) * 0.05;
          coreGroup.position.set(
            groupX + (state.finePointer && !state.reducedMotion ? mouseX * 0.3 : 0),
            groupY - (state.finePointer && !state.reducedMotion ? mouseY * 0.2 : 0),
            0
          );
          coreGroup.scale.setScalar(groupScale * (1 + Math.sin(elapsed * 1.6) * 0.018));

          const rotationSpeed = state.reducedMotion ? 0.0002 : 0.0035;
          core.rotation.y += rotationSpeed;
          core.rotation.x += rotationSpeed * 0.6;
          innerCore.rotation.y -= rotationSpeed * 2.4;
          innerCore.rotation.z += rotationSpeed;
          networkGroup.rotation.y += rotationSpeed * 0.5;
          dust.rotation.y = elapsed * 0.012 + state.scrollProgress * 1.4;
          dust.rotation.x = state.scrollProgress * 0.5;
          currentColor.lerp(sceneColors[state.sceneIndex] ?? sceneColors[0], 0.05);
          core.material.color.copy(currentColor);
          nodes.material.color.copy(currentColor);
          lines.material.opacity = 0.2 + Math.sin(elapsed * 2) * 0.08;
          camera.position.x += ((state.finePointer && !state.reducedMotion ? mouseX * 0.6 : 0) - camera.position.x) * 0.03;
          camera.position.y += ((state.finePointer && !state.reducedMotion ? -mouseY * 0.4 : 0) - camera.position.y) * 0.03;
          camera.lookAt(0, 0, 0);
          try {
            renderer.render(scene, camera);
          } catch {
            fail();
          }
        };
        const visibilityChange = () => {
          if (document.hidden) {
            cancelAnimationFrame(frame);
            frame = 0;
          } else if (frame === 0) {
            lastFrameTime = 0;
            frame = requestAnimationFrame(render);
          }
        };

        resize();
        document.body.classList.remove("nogl");
        window.addEventListener("resize", onResize);
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        document.addEventListener("visibilitychange", visibilityChange);
        if (!document.hidden) frame = requestAnimationFrame(render);

        removeListeners = () => {
          window.removeEventListener("resize", onResize);
          window.removeEventListener("pointermove", onPointerMove);
          document.removeEventListener("visibilitychange", visibilityChange);
          window.clearTimeout(resizeTimer);
        };
        return () => {
          removeListeners();
          cancelAnimationFrame(frame);
          frame = 0;
          disposeResources?.();
          disposeRenderer();
        };
      } catch {
        fail();
      }
    };

    let teardown: (() => void) | undefined;
    void initialize().then((cleanup) => {
      teardown = cleanup;
    });

    return () => {
      cancelled = true;
      teardown?.();
      cancelAnimationFrame(frame);
      window.clearTimeout(resizeTimer);
      document.body.classList.remove("nogl");
    };
  }, [smallScreen]);

  return <canvas ref={canvasRef} id="gl" className="three-background" aria-hidden="true" />;
}
