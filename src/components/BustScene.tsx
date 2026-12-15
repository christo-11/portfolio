import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Sparkles, View, useGLTF } from "@react-three/drei";
import { Bloom, ChromaticAberration, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";

type Finish = "holographic" | "glass" | "marble" | "gold";

function BustModel({ finish = "holographic", scale = 1 }: { finish?: Finish; scale?: number }) {
  const { scene } = useGLTF("/models/hero-bust.glb");
  const group = useRef<THREE.Group>(null);
  const reduceMotion = useRef(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const { pointer } = useThree();

  useEffect(() => {
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const material = new THREE.MeshPhysicalMaterial({
        color: finish === "holographic" ? "#7d87cf" : finish === "glass" ? "#72d9d6" : finish === "marble" ? "#ead7df" : "#ffd56a",
        metalness: finish === "holographic" || finish === "gold" ? 1 : 0.15,
        roughness: finish === "holographic" ? 0.12 : finish === "glass" ? 0.08 : finish === "marble" ? 0.42 : 0.18,
        transmission: finish === "glass" ? 0.9 : 0,
        thickness: finish === "glass" ? 1.2 : 0,
        ior: finish === "glass" ? 1.4 : 1.5,
        iridescence: finish === "holographic" ? 1 : 0,
        iridescenceIOR: finish === "holographic" ? 1.6 : 1,
        clearcoat: finish === "holographic" ? 1 : 0.15,
        clearcoatRoughness: 0.12,
        envMapIntensity: 1.4,
        emissive: finish === "gold" ? "#112d55" : finish === "holographic" ? "#20123d" : "#000000",
        emissiveIntensity: finish === "gold" ? 0.25 : 0.08,
      });
      object.material = material;
      object.castShadow = true;
      object.receiveShadow = true;
    });
  }, [scene, finish]);

  useFrame((state, delta) => {
    if (!group.current) return;
    const targetX = reduceMotion.current ? 0 : -0.12 + pointer.x * 0.16;
    const targetY = reduceMotion.current ? 0 : pointer.y * 0.12;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetX, 4, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetY, 4, delta);
    if (!reduceMotion.current) group.current.position.y = 0.08 + Math.sin(state.clock.elapsedTime * 0.75) * 0.07;
  });

  return (
    <group ref={group} scale={scale} rotation={[0, -0.12, 0]} position={[0, 0.05, 0]}>
      <primitive object={scene} />
    </group>
  );
}

export function BustCanvas() {
  const [desktop, setDesktop] = useState(window.innerWidth >= 768);
  const [visible, setVisible] = useState(true);
  const canvasRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const update = () => setDesktop(window.innerWidth >= 768);
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  useEffect(() => {
    if (!canvasRef.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    observer.observe(canvasRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={canvasRef} className="shared-bust-canvas" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 5], fov: 32 }}
        frameloop={visible ? "always" : "never"}
        style={{ pointerEvents: "none" }}
      >
        <View.Port />
        {desktop && (
          <EffectComposer>
            <Bloom intensity={0.32} luminanceThreshold={0.7} luminanceSmoothing={0.75} />
            <ChromaticAberration offset={new THREE.Vector2(0.00035, 0.00035)} radialModulation={false} modulationOffset={0} />
            <Noise opacity={0.03} />
            <Vignette eskil={false} offset={0.15} darkness={0.55} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}

export function HeroBustView() {
  return (
    <View className="hero-bust-view">
      <color attach="background" args={["#5a3c8c"]} />
      <fog attach="fog" args={["#5a3c8c", 5, 9]} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[4, 5, 6]} intensity={2.4} color="#bfeaff" />
      <pointLight position={[3, 1, 3]} intensity={18} distance={7} color="#ec4899" />
      <pointLight position={[-3, 2, 2]} intensity={12} distance={7} color="#22d3ee" />
      <pointLight position={[0, 4, 1]} intensity={10} distance={6} color="#c6f000" />
      <Suspense fallback={null}>
        <BustModel finish="holographic" scale={1.7} />
        <Sparkles count={18} scale={[3, 2.5, 1]} size={1.2} speed={0.25} opacity={0.35} color="#c6f000" />
        <Environment preset="city" />
        <ContactShadows position={[0, -1.55, 0]} opacity={0.38} scale={4} blur={2.5} far={3} />
      </Suspense>
    </View>
  );
}

export function CardBustView({ variant = 0 }: { variant?: number }) {
  const finish: Finish = variant === 0 ? "glass" : variant === 1 ? "marble" : "gold";
  return (
    <View className="card-bust-view">
      <color attach="background" args={["#1c2556"]} />
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 5, 4]} intensity={2.2} color={variant === 1 ? "#ffc2dc" : "#aeeeff"} />
      <pointLight position={[-3, 0, 3]} intensity={14} distance={6} color={variant === 2 ? "#c6f000" : "#ec4899"} />
      <pointLight position={[3, 2, 2]} intensity={10} distance={6} color="#22d3ee" />
      <Suspense fallback={null}>
        <BustModel finish={finish} scale={1.12} />
        <Environment preset="city" />
        <ContactShadows position={[0, -1.3, 0]} opacity={0.32} scale={3} blur={2} far={2.5} />
      </Suspense>
    </View>
  );
}

export function PanelBustView({ variant = 0 }: { variant?: number }) {
  const finish: Finish = variant === 0 ? "holographic" : variant === 1 ? "glass" : variant === 2 ? "marble" : "gold";
  return (
    <View className="panel-bust-view">
      <color attach="background" args={["#11183f"]} />
      <ambientLight intensity={0.72} />
      <directionalLight position={[4, 5, 6]} intensity={2.4} color="#bfeaff" />
      <pointLight position={[-3, 1, 3]} intensity={16} distance={6} color="#ec4899" />
      <pointLight position={[3, 2, 2]} intensity={12} distance={6} color="#22d3ee" />
      <pointLight position={[0, 4, 1]} intensity={9} distance={6} color="#c6f000" />
      <Suspense fallback={null}>
        <BustModel finish={finish} scale={1.45} />
        <Sparkles count={10} scale={[2.5, 2, 1]} size={1} speed={0.2} opacity={0.28} color="#c6f000" />
        <Environment preset="city" />
        <ContactShadows position={[0, -1.25, 0]} opacity={0.4} scale={3.2} blur={2.2} far={2.8} />
      </Suspense>
    </View>
  );
}

useGLTF.preload("/models/hero-bust.glb");
