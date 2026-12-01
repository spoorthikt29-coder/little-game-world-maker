import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useGame } from "../store";
import { MISSIONS } from "../missions";
import { anim, FOCUS } from "./anim";
import { City } from "./City";
import { Mayor } from "./Mayor";

function Stepper() {
  useFrame((_, d) => {
    const dt = Math.min(d, 0.05);
    const { completed, pulse } = useGame.getState();
    const k = 1 - Math.exp(-1.4 * dt);
    let sum = 0;
    for (let i = 0; i < 4; i++) { const target = completed[i] ? 1 : 0; anim.up[i] = anim.up[i]! + (target - anim.up[i]!) * k; sum += anim.up[i]!; }
    anim.all = sum / 4;
    anim.pulse = pulse;
    anim.t += dt;
  });
  return null;
}

function CameraRig() {
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3(...FOCUS.overview.look));
  const pos = useRef(new THREE.Vector3());
  const tgt = useRef(new THREE.Vector3());
  useFrame((s, d) => {
    const { screen, mission } = useGame.getState();
    if (screen === "explore") return;
    let f = FOCUS.overview;
    if (screen === "menu" || screen === "how" || screen === "settings" || screen === "loading") f = FOCUS.overview;
    else if (screen === "intro") f = FOCUS.intro;
    else if ((screen === "mission" || screen === "complete") && mission !== null) f = FOCUS[MISSIONS[mission]?.focus ?? "overview"];
    else if (screen === "victory") f = FOCUS.victory;
    const t = s.clock.elapsedTime;
    pos.current.set(...f.cam);
    if (screen === "menu" || screen === "how" || screen === "settings" || screen === "loading" || screen === "victory") {
      const a = t * 0.08; const r = Math.hypot(f.cam[0], f.cam[2]);
      pos.current.set(Math.cos(a) * r, f.cam[1], Math.sin(a) * r);
    }
    tgt.current.set(...f.look);
    const k = 1 - Math.exp(-2.2 * Math.min(d, 0.05));
    camera.position.lerp(pos.current, k);
    look.current.lerp(tgt.current, k);
    camera.lookAt(look.current);
  });
  return null;
}

function Ready() {
  const done = useRef(false);
  useFrame(() => { if (!done.current) { done.current = true; document.querySelector("[data-scene]")?.setAttribute("data-scene-ready", "1"); } });
  return null;
}

export default function Scene() {
  const screen = useGame((s) => s.screen);
  useEffect(() => () => { document.querySelector("[data-scene]")?.removeAttribute("data-scene-ready"); }, []);
  return (
    <div data-scene className="absolute inset-0">
      <Canvas shadows dpr={[1, 1.75]} camera={{ position: [15, 15, 17], fov: 45 }} gl={{ antialias: true }}>
        <Stepper />
        <CameraRig />
        <ambientLight intensity={0.45} />
        <hemisphereLight args={["#fff4dd", "#6a8a4a", 0.6]} />
        <directionalLight position={[12, 20, 8]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} />
        <Environment resolution={64}>
          <Lightformer intensity={2} position={[0, 5, 0]} scale={[10, 10, 1]} />
          <Lightformer intensity={1} color="#bde" position={[-5, 1, -1]} rotation-y={Math.PI / 2} scale={[20, 1, 1]} />
        </Environment>
        <City />
        <Mayor />
        {screen === "explore" && <OrbitControls target={[0, 0, 1]} maxPolarAngle={Math.PI / 2.2} minDistance={6} maxDistance={35} />}
        <Ready />
      </Canvas>
    </div>
  );
}
