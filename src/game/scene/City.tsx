import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { anim } from "./anim";

const C = (h: string) => new THREE.Color(h);
const tmpC = new THREE.Color();

function grassTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2500; i++) { const v = 200 + Math.random() * 55; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 3); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 12); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function roadTexture() {
  const c = document.createElement("canvas"); c.width = 64; c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#4a4d55"; g.fillRect(0, 0, 64, 256);
  g.fillStyle = "#f2e6a0"; for (let y = 0; y < 256; y += 64) g.fillRect(29, y, 6, 32);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}

function Ground() {
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const tex = useMemo(() => grassTexture(), []);
  const dirty = C("#9a8f63"), clean = C("#6cc24a");
  useFrame(() => { mat.current?.color.lerpColors(dirty, clean, Math.min(1, anim.up[0]! * 0.4 + anim.up[1]! * 0.3 + anim.up[2]! * 0.3)); });
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[60, 60]} />
      <meshStandardMaterial ref={mat} map={tex} roughness={0.95} />
    </mesh>
  );
}

function Roads() {
  const tv = useMemo(() => { const t = roadTexture(); t.repeat.set(1, 8); return t; }, []);
  const th = useMemo(() => { const t = roadTexture(); t.repeat.set(1, 8); return t; }, []);
  return (
    <group position={[0, 0.02, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]} receiveShadow><planeGeometry args={[2.2, 30]} /><meshStandardMaterial map={tv} roughness={0.9} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.005, 1]} receiveShadow><planeGeometry args={[2.2, 30]} /><meshStandardMaterial map={th} roughness={0.9} /></mesh>
    </group>
  );
}

function River() {
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const trash = useRef<THREE.Group>(null);
  const dirty = C("#6b5a3a"), clean = C("#3aa7e8");
  useFrame((s) => {
    const u = anim.up[1]!;
    if (mat.current) { mat.current.color.lerpColors(dirty, clean, u); mat.current.emissive.lerpColors(C("#000"), C("#0a3a66"), u); }
    if (trash.current) trash.current.children.forEach((c, i) => { c.position.x = ((s.clock.elapsedTime * 0.6 + i * 4) % 30) - 15; c.position.y = 0.12 + Math.sin(s.clock.elapsedTime * 2 + i) * 0.04; c.scale.setScalar(Math.max(0.001, 1 - u)); });
  });
  return (
    <group position={[0, 0.03, 12]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 3.2]} /><meshStandardMaterial ref={mat} roughness={0.15} metalness={0.2} /></mesh>
      <mesh position={[0, 0.25, 0]} castShadow><boxGeometry args={[2.6, 0.2, 3.6]} /><meshStandardMaterial color="#9b7b55" /></mesh>
      <group ref={trash}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <mesh key={i} position={[0, 0.1, (i % 3) - 1]} rotation={[0, i, Math.PI / 2]}><cylinderGeometry args={[0.08, 0.08, 0.35, 8]} /><meshStandardMaterial color={["#e8e8e8", "#7fd0ff", "#ff6b6b"][i % 3]} /></mesh>
        ))}
      </group>
    </group>
  );
}

function Litter() {
  const g = useRef<THREE.Group>(null);
  const pts = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ x: Math.sin(i * 12.9) * 10, z: Math.cos(i * 7.3) * 9 + 3, c: ["#d9d9d9", "#e94f4f", "#4f9ae9", "#c4a35a", "#8bd17c"][i % 5]!, r: i })), []);
  useFrame(() => { const s = Math.max(0.001, 1 - anim.up[1]!); g.current?.children.forEach((c) => c.scale.setScalar(s)); });
  return (
    <group ref={g}>
      {pts.map((p) => <mesh key={p.r} position={[p.x, 0.08, p.z]} rotation={[0, p.r, 0]} castShadow><boxGeometry args={[0.3, 0.12, 0.22]} /><meshStandardMaterial color={p.c} /></mesh>)}
    </group>
  );
}

function Tree({ p, grow, s = 1 }: { p: [number, number, number]; grow: number; s?: number }) {
  const g = useRef<THREE.Group>(null);
  const leaf = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((st) => {
    const u = grow < 0 ? 1 : anim.up[grow]!;
    const sc = (0.55 + u * 0.6) * s;
    g.current?.scale.setScalar(grow === 0 && s < 0.9 ? Math.max(0.001, u * s) : sc);
    if (g.current) g.current.rotation.z = Math.sin(st.clock.elapsedTime * 1.3 + p[0]) * 0.04;
    leaf.current?.color.lerpColors(C("#7d8a4a"), C("#3fae4f"), Math.max(u, anim.all * 0.5));
  });
  return (
    <group ref={g} position={p}>
      <mesh position={[0, 0.5, 0]} castShadow><cylinderGeometry args={[0.1, 0.14, 1, 8]} /><meshStandardMaterial color="#7a5232" /></mesh>
      <mesh position={[0, 1.35, 0]} castShadow><icosahedronGeometry args={[0.65, 1]} /><meshStandardMaterial ref={leaf} flatShading roughness={0.8} /></mesh>
      <mesh position={[0.25, 1.75, 0.1]} castShadow><icosahedronGeometry args={[0.4, 1]} /><meshStandardMaterial color="#4cbd5a" flatShading /></mesh>
    </group>
  );
}

const HOUSE_COLORS = ["#ff8a65", "#ffd54f", "#81d4fa", "#ce93d8", "#a5d6a7", "#ffab91"];
function House({ p, i, rot = 0 }: { p: [number, number, number]; i: number; rot?: number }) {
  const wall = useRef<THREE.MeshStandardMaterial>(null);
  const solar = useRef<THREE.Group>(null);
  const win = useRef<THREE.MeshStandardMaterial>(null);
  const grey = C("#8d8a86"), color = C(HOUSE_COLORS[i % HOUSE_COLORS.length]!);
  useFrame(() => {
    const u = anim.up[3]!;
    wall.current?.color.lerpColors(grey, color, Math.max(u, anim.up[0]! * 0.25));
    if (solar.current) { solar.current.scale.setScalar(Math.max(0.001, u)); }
    if (win.current) win.current.emissiveIntensity = 1.2 - u * 0.9;
  });
  return (
    <group position={p} rotation={[0, rot, 0]}>
      <mesh position={[0, 0.7, 0]} castShadow receiveShadow><boxGeometry args={[1.8, 1.4, 1.6]} /><meshStandardMaterial ref={wall} roughness={0.8} /></mesh>
      <mesh position={[0, 1.75, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[1.45, 0.9, 4]} /><meshStandardMaterial color="#a8443a" flatShading /></mesh>
      <mesh position={[0, 0.45, 0.81]}><boxGeometry args={[0.4, 0.8, 0.02]} /><meshStandardMaterial color="#6b4226" /></mesh>
      {[-0.55, 0.55].map((x) => <mesh key={x} position={[x, 0.95, 0.81]}><boxGeometry args={[0.35, 0.35, 0.02]} /><meshStandardMaterial ref={x < 0 ? win : undefined} color="#fff6c8" emissive="#ffcc55" emissiveIntensity={1} /></mesh>)}
      <group ref={solar} position={[0.35, 1.75, 0.35]} rotation={[-0.6, 0, 0]}>
        <mesh castShadow><boxGeometry args={[0.9, 0.05, 0.6]} /><meshStandardMaterial color="#1d3b8a" metalness={0.7} roughness={0.2} emissive="#0a1a55" /></mesh>
      </group>
    </group>
  );
}

function Supermarket() {
  return (
    <group position={[-7, 0, -6]}>
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow><boxGeometry args={[5, 2.2, 3.2]} /><meshStandardMaterial color="#f2efe6" /></mesh>
      <mesh position={[0, 2.35, 1.4]} castShadow><boxGeometry args={[5.2, 0.3, 0.6]} /><meshStandardMaterial color="#e84a4a" /></mesh>
      <mesh position={[0, 0.8, 1.61]}><boxGeometry args={[3.5, 1.2, 0.02]} /><meshStandardMaterial color="#9fd3f2" metalness={0.4} roughness={0.1} /></mesh>
      {[-1.5, -0.5, 0.5, 1.5].map((x, i) => <mesh key={x} position={[x, 2.55, 1.7]} rotation={[0.4, 0, 0]}><boxGeometry args={[1, 0.05, 0.6]} /><meshStandardMaterial color={i % 2 ? "#ffffff" : "#e84a4a"} /></mesh>)}
      <mesh position={[0, 2.9, 0]}><boxGeometry args={[2.2, 0.6, 0.15]} /><meshStandardMaterial color="#2f9e5b" emissive="#2f9e5b" emissiveIntensity={0.3} /></mesh>
    </group>
  );
}

function RecyclingCentre() {
  const gears = useRef<THREE.Group>(null);
  const sign = useRef<THREE.MeshStandardMaterial>(null);
  const belt = useRef<THREE.Group>(null);
  const speed = useRef(0);
  const lastPulse = useRef(0);
  useFrame((_, d) => {
    const u = anim.up[2]!;
    if (anim.pulse !== lastPulse.current) { lastPulse.current = anim.pulse; speed.current = 6; }
    speed.current = Math.max(u * 1.5 + 0.1, speed.current - d * 3);
    gears.current?.children.forEach((g, i) => { g.rotation.z += d * speed.current * (i % 2 ? -1 : 1); });
    belt.current?.children.forEach((b) => { b.position.x += d * speed.current * 0.5; if (b.position.x > 1.8) b.position.x = -1.8; });
    if (sign.current) sign.current.emissiveIntensity = 0.1 + u * 1.2;
  });
  return (
    <group position={[7, 0, -6]}>
      <mesh position={[0, 1.3, -0.3]} castShadow receiveShadow><boxGeometry args={[5, 2.6, 2.6]} /><meshStandardMaterial color="#7fa7b8" metalness={0.3} /></mesh>
      <mesh position={[0, 2.8, -0.3]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[1.3, 1.3, 5, 3, 1, false, 0, Math.PI]} /><meshStandardMaterial color="#5b8494" side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 2.2, 1.02]}><circleGeometry args={[0.45, 24]} /><meshStandardMaterial ref={sign} color="#4cd964" emissive="#4cd964" /></mesh>
      <group ref={gears} position={[0, 1, 1.05]}>
        {[-1.6, 1.6].map((x) => <mesh key={x} position={[x, 0.3, 0]}><torusGeometry args={[0.35, 0.1, 6, 10]} /><meshStandardMaterial color="#f6c543" metalness={0.6} roughness={0.3} /></mesh>)}
      </group>
      <mesh position={[0, 0.35, 1.7]} castShadow><boxGeometry args={[4, 0.15, 0.7]} /><meshStandardMaterial color="#333842" /></mesh>
      <group ref={belt} position={[0, 0.55, 1.7]}>
        {[-1.5, -0.5, 0.5, 1.5].map((x, i) => <mesh key={x} position={[x, 0, 0]} castShadow><boxGeometry args={[0.3, 0.25, 0.3]} /><meshStandardMaterial color={["#4f9ae9", "#8bd17c", "#f6c543", "#e94f4f"][i]} /></mesh>)}
      </group>
    </group>
  );
}

function Factory() {
  const puffs = useRef<THREE.Group>(null);
  useFrame((s, d) => {
    const clear = Math.min(1, anim.up[2]! * 0.7 + anim.up[3]! * 0.3);
    puffs.current?.children.forEach((p, i) => {
      p.position.y += d * 0.9; p.position.x += d * 0.3;
      if (p.position.y > 6) { p.position.set(0, 0, 0); }
      const life = p.position.y / 6;
      p.scale.setScalar(Math.max(0.001, (0.4 + life * 1.3) * (1 - clear * 0.85)));
      const m = (p as THREE.Mesh).material as THREE.MeshStandardMaterial;
      m.color.lerpColors(C("#3d3a36"), C("#f2f2f2"), clear); m.opacity = (1 - life) * 0.75;
      void s; void i;
    });
  });
  return (
    <group position={[12, 0, -11]}>
      <mesh position={[0, 1.2, 0]} castShadow><boxGeometry args={[4, 2.4, 3]} /><meshStandardMaterial color="#8a6e5c" /></mesh>
      {[-1, 1].map((x) => <mesh key={x} position={[x, 3.3, 0]} castShadow><cylinderGeometry args={[0.3, 0.4, 2.2, 12]} /><meshStandardMaterial color="#6a5a50" /></mesh>)}
      <group position={[-1, 4.4, 0]} ref={puffs}>
        {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[i * 0.05, i * 0.5, 0]}><sphereGeometry args={[0.4, 10, 8]} /><meshStandardMaterial transparent depthWrite={false} /></mesh>)}
      </group>
    </group>
  );
}

function TownHall() {
  return (
    <group position={[-7, 0, -13]}>
      <mesh position={[0, 1.4, 0]} castShadow><boxGeometry args={[4, 2.8, 2.5]} /><meshStandardMaterial color="#efe2c6" /></mesh>
      <mesh position={[0, 3.2, 0]} castShadow><coneGeometry args={[2.9, 0.9, 4]} /><meshStandardMaterial color="#c5b48f" flatShading /></mesh>
      {[-1.5, -0.5, 0.5, 1.5].map((x) => <mesh key={x} position={[x, 1.2, 1.35]} castShadow><cylinderGeometry args={[0.13, 0.13, 2.4, 10]} /><meshStandardMaterial color="#ffffff" /></mesh>)}
    </group>
  );
}

function StreetLights() {
  const mats = useRef<THREE.MeshStandardMaterial[]>([]);
  const pos: [number, number][] = [[1.5, -6], [1.5, -11], [-1.5, 6], [-1.5, 9], [5, 2.5], [10, 2.5], [-5, -0.5], [-10, -0.5]];
  useFrame((s) => { const glow = 0.6 + anim.up[3]! * 1.2 + Math.sin(s.clock.elapsedTime * 3) * 0.05; mats.current.forEach((m) => { if (m) m.emissiveIntensity = glow; }); });
  return (
    <group>
      {pos.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 1, 0]} castShadow><cylinderGeometry args={[0.05, 0.07, 2, 8]} /><meshStandardMaterial color="#3a3f4a" metalness={0.6} /></mesh>
          <mesh position={[0, 2.05, 0]}><sphereGeometry args={[0.16, 12, 10]} /><meshStandardMaterial ref={(m) => { if (m) mats.current[i] = m; }} color="#fff3b0" emissive="#ffd25a" /></mesh>
        </group>
      ))}
    </group>
  );
}

function Cars() {
  const g = useRef<THREE.Group>(null);
  const cars = [{ c: "#e84a4a", axis: "x", off: 0, lane: 0.5 }, { c: "#4a7de8", axis: "z", off: 9, lane: -0.5 }, { c: "#f6c543", axis: "x", off: 17, lane: -0.5 }, { c: "#2f9e5b", axis: "z", off: 4, lane: 0.5 }];
  useFrame((s) => {
    g.current?.children.forEach((car, i) => {
      const cd = cars[i]!; const dir = cd.lane > 0 ? 1 : -1;
      const v = (((s.clock.elapsedTime * 2.2 * dir + cd.off) % 28) + 28) % 28 - 14;
      if (cd.axis === "x") { car.position.set(v, 0, 1 + cd.lane); car.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; }
      else { car.position.set(cd.lane, 0, v + 1); car.rotation.y = dir > 0 ? 0 : Math.PI; }
    });
  });
  return (
    <group ref={g}>
      {cars.map((c, i) => (
        <group key={i}>
          <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[0.5, 0.3, 0.9]} /><meshStandardMaterial color={c.c} metalness={0.3} roughness={0.4} /></mesh>
          <mesh position={[0, 0.55, -0.05]} castShadow><boxGeometry args={[0.42, 0.22, 0.5]} /><meshStandardMaterial color="#cfe8ff" metalness={0.5} roughness={0.1} /></mesh>
          {[[-0.25, 0.3], [0.25, 0.3], [-0.25, -0.3], [0.25, -0.3]].map(([x, z], k) => <mesh key={k} position={[x!, 0.13, z!]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.12, 0.12, 0.08, 10]} /><meshStandardMaterial color="#222" /></mesh>)}
        </group>
      ))}
    </group>
  );
}

function Park() {
  const g = useRef<THREE.Group>(null);
  useFrame(() => { g.current?.scale.setScalar(Math.max(0.001, anim.up[0]!)); });
  return (
    <group position={[7, 0, 6]}>
      <group ref={g}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}><circleGeometry args={[3.3, 32]} /><meshStandardMaterial color="#5ccf5a" /></mesh>
        <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.9, 1, 0.4, 20]} /><meshStandardMaterial color="#d8d2c4" /></mesh>
        <mesh position={[0, 0.46, 0]}><cylinderGeometry args={[0.75, 0.75, 0.05, 20]} /><meshStandardMaterial color="#4fc3f7" emissive="#1a6fa0" /></mesh>
        {[[-1.8, 1], [1.8, -1]].map(([x, z], i) => <mesh key={i} position={[x!, 0.25, z!]} castShadow><boxGeometry args={[1, 0.1, 0.35]} /><meshStandardMaterial color="#8b5a2b" /></mesh>)}
        {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[Math.cos(i) * 2.7, 0.12, Math.sin(i) * 2.7]}><sphereGeometry args={[0.1, 8, 6]} /><meshStandardMaterial color={["#ff6b9d", "#ffe066", "#b388ff"][i % 3]} /></mesh>)}
      </group>
      <Tree p={[-2.2, 0, -1.8]} grow={0} s={0.85} />
      <Tree p={[2.3, 0, 1.6]} grow={0} s={0.8} />
      <Tree p={[0.5, 0, 2.8]} grow={0} s={0.7} />
    </group>
  );
}

function Sky() {
  useFrame((s) => {
    const u = anim.all;
    const bg = s.scene.background as THREE.Color | null;
    tmpC.lerpColors(C("#b7a98c"), C("#9fdcff"), u);
    if (bg) bg.copy(tmpC);
    if (s.scene.fog instanceof THREE.Fog) { s.scene.fog.color.copy(tmpC); s.scene.fog.near = 18 + u * 20; s.scene.fog.far = 45 + u * 40; }
  });
  return null;
}

export function City() {
  const trees: [number, number, number][] = [[-3, 0, -3], [-11, 0, -3], [3, 0, -9], [3.5, 0, 4], [-3, 0, 4.5], [11, 0, 2.8], [-12, 0, 9], [4, 0, -3], [-3.5, 0, -10], [13, 0, -4], [-13, 0, 3], [10, 0, 9]];
  return (
    <group>
      <color attach="background" args={["#b7a98c"]} />
      <fog attach="fog" args={["#b7a98c", 18, 45]} />
      <Sky />
      <Ground />
      <Roads />
      <River />
      <Litter />
      <Supermarket />
      <RecyclingCentre />
      <Factory />
      <TownHall />
      <House p={[-5, 0, 4.5]} i={0} />
      <House p={[-8, 0, 4.5]} i={1} />
      <House p={[-11, 0, 4.5]} i={2} />
      <House p={[-6.5, 0, 7.5]} i={3} rot={Math.PI} />
      <House p={[-9.5, 0, 7.5]} i={4} rot={Math.PI} />
      <House p={[-4, 0, -10]} i={5} />
      <Park />
      <StreetLights />
      <Cars />
      {trees.map((p, i) => <Tree key={i} p={p} grow={1 + (i % 3)} />)}
    </group>
  );
}
