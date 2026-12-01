import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGame } from "../store";
import { FOCUS } from "./anim";

function badgeTexture() {
  const c = document.createElement("canvas");
  c.width = 128; c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f6c543"; g.fillRect(0, 0, 128, 64);
  g.strokeStyle = "#b8860b"; g.lineWidth = 6; g.strokeRect(3, 3, 122, 58);
  g.fillStyle = "#4a2d00"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("MAYOR", 64, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const SKIN = "#ffd6b5", JACKET = "#2f9e5b", HAT = "#1f5e3a", PANTS = "#3b4a6b";

export function Mayor({ position }: { position?: [number, number, number] }) {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null), armR = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null), legR = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const browL = useRef<THREE.Mesh>(null), browR = useRef<THREE.Mesh>(null);
  const smile = useRef<THREE.Mesh>(null), frown = useRef<THREE.Mesh>(null), oMouth = useRef<THREE.Mesh>(null);
  const sparkle = useRef<THREE.Group>(null);
  const badge = useMemo(() => badgeTexture(), []);
  const blink = useRef({ next: 2, t: 0 });
  const walkAngle = useRef(0);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, d) => {
    const dt = Math.min(d, 0.05);
    const t = state.clock.elapsedTime;
    const { mood, screen, mission } = useGame.getState();
    const r = root.current; if (!r || !body.current || !head.current || !armL.current || !armR.current || !legL.current || !legR.current) return;
    const k = 1 - Math.exp(-6 * dt);

    // Where to stand
    const walking = screen === "victory" || screen === "explore";
    let target: [number, number, number] = position ?? FOCUS.overview.mayor;
    if (screen === "intro" || screen === "menu" || screen === "how" || screen === "settings") target = FOCUS.intro.mayor;
    if ((screen === "mission" || screen === "complete") && mission !== null) {
      const keys = ["supermarket", "river", "recycling", "houses"] as const;
      target = FOCUS[keys[mission] ?? "supermarket"].mayor;
    }
    let moving = false;
    if (walking) {
      walkAngle.current += dt * 0.35;
      const a = walkAngle.current;
      tmp.set(Math.cos(a) * 4.2, 0, Math.sin(a) * 4.2 + 1.5);
      r.position.lerp(tmp, k);
      r.rotation.y = -a + Math.PI; // tangent
      moving = true;
    } else {
      tmp.set(...target);
      const dist = r.position.distanceTo(tmp);
      moving = dist > 0.15;
      if (moving) {
        const dir = tmp.clone().sub(r.position).normalize();
        r.position.addScaledVector(dir, Math.min(dist, dt * 9));
        r.rotation.y = Math.atan2(dir.x, dir.z);
      } else {
        const cam = state.camera.position;
        const want = Math.atan2(cam.x - r.position.x, cam.z - r.position.z);
        let diff = want - r.rotation.y; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        r.rotation.y += diff * k;
      }
    }

    // Defaults
    let bodyY = Math.sin(t * 2) * 0.03, headTilt = 0, headNod = 0;
    let aL = 0.15, aR = -0.15, aLx = 0, aRx = 0, lL = 0, lR = 0;
    let browRot = 0, browY = 0, eyeScale = 1;
    let mouth: "smile" | "frown" | "o" = "smile";
    let spark = 0;

    if (moving) {
      const s = Math.sin(t * 10);
      lL = s * 0.6; lR = -s * 0.6; aLx = -s * 0.5; aRx = s * 0.5; bodyY = Math.abs(Math.cos(t * 10)) * 0.08;
      if (walking && Math.sin(t * 0.8) > 0.7) { aR = -2.6 + Math.sin(t * 12) * 0.4; } // wave while walking
      if (walking && Math.sin(t * 0.6 + 2) > 0.85) { bodyY = Math.abs(Math.sin(t * 8)) * 0.5; }
    } else switch (mood) {
      case "happy":
        bodyY = Math.abs(Math.sin(t * 7)) * 0.4; aL = 2.4; aR = -2.4; spark = 1; browY = 0.03; break;
      case "excited":
        bodyY = Math.abs(Math.sin(t * 8)) * 0.55; aL = 1.3 + Math.sin(t * 16) * 0.3; aR = -1.3 - Math.sin(t * 16) * 0.3; aLx = -1.2; aRx = -1.2; spark = 1; mouth = "o"; break;
      case "sad":
        headNod = 0.3; browRot = -0.35; mouth = "frown"; aL = 0.05; aR = -0.05; bodyY = -0.04; break;
      case "confused":
        headTilt = 0.35; browRot = 0.3; aR = -2.2; aRx = -0.6; mouth = "frown"; break;
      case "surprised":
        eyeScale = 1.35; browY = 0.06; mouth = "o"; aL = 0.8; aR = -0.8; break;
      case "proud":
        aL = 0.9; aR = -0.9; aLx = 0.9; aRx = 0.9; headNod = -0.15; bodyY = 0.02; break;
      case "wave":
        aR = -2.6 + Math.sin(t * 10) * 0.45; break;
      case "point":
        aR = -1.5; aRx = -1.2; headTilt = Math.sin(t * 2) * 0.05; break;
      default:
        headTilt = Math.sin(t * 0.9) * 0.06;
    }

    body.current.position.y += (bodyY - body.current.position.y) * Math.min(1, dt * 18);
    head.current.rotation.z += (headTilt - head.current.rotation.z) * k;
    head.current.rotation.x += (headNod - head.current.rotation.x) * k;
    armL.current.rotation.z += (aL - armL.current.rotation.z) * k;
    armR.current.rotation.z += (aR - armR.current.rotation.z) * k;
    armL.current.rotation.x += (aLx - armL.current.rotation.x) * k;
    armR.current.rotation.x += (aRx - armR.current.rotation.x) * k;
    legL.current.rotation.x += (lL - legL.current.rotation.x) * Math.min(1, dt * 15);
    legR.current.rotation.x += (lR - legR.current.rotation.x) * Math.min(1, dt * 15);

    // Face
    const b = blink.current; b.t += dt;
    let blinkS = 1;
    if (b.t > b.next) { blinkS = 0.1; if (b.t > b.next + 0.12) { b.t = 0; b.next = 2 + Math.random() * 3; } }
    if (eyes.current) { eyes.current.scale.set(eyeScale, eyeScale * blinkS, eyeScale); }
    if (browL.current && browR.current) {
      browL.current.rotation.z += (-browRot - browL.current.rotation.z) * k;
      browR.current.rotation.z += (browRot - browR.current.rotation.z) * k;
      browL.current.position.y = 0.36 + browY; browR.current.position.y = 0.36 + browY;
    }
    if (smile.current) smile.current.visible = mouth === "smile";
    if (frown.current) frown.current.visible = mouth === "frown";
    if (oMouth.current) oMouth.current.visible = mouth === "o";
    if (sparkle.current) { sparkle.current.visible = spark > 0; sparkle.current.rotation.y = t * 3; }
  });

  const mat = (c: string, rough = 0.6) => <meshStandardMaterial color={c} roughness={rough} />;
  return (
    <group ref={root} position={position ?? FOCUS.intro.mayor} scale={0.9}>
      <group ref={body}>
        {/* legs */}
        <group ref={legL} position={[-0.18, 0.55, 0]}><mesh position={[0, -0.25, 0]} castShadow><capsuleGeometry args={[0.12, 0.3, 4, 10]} />{mat(PANTS)}</mesh><mesh position={[0, -0.5, 0.06]}><sphereGeometry args={[0.14, 12, 10]} />{mat("#3a2a1f")}</mesh></group>
        <group ref={legR} position={[0.18, 0.55, 0]}><mesh position={[0, -0.25, 0]} castShadow><capsuleGeometry args={[0.12, 0.3, 4, 10]} />{mat(PANTS)}</mesh><mesh position={[0, -0.5, 0.06]}><sphereGeometry args={[0.14, 12, 10]} />{mat("#3a2a1f")}</mesh></group>
        {/* body / jacket */}
        <mesh position={[0, 1.0, 0]} scale={[1, 1.05, 0.85]} castShadow><sphereGeometry args={[0.5, 24, 20]} />{mat(JACKET, 0.5)}</mesh>
        <mesh position={[0, 1.0, 0.36]} scale={[0.35, 0.9, 0.3]}><sphereGeometry args={[0.5, 16, 12]} />{mat("#f4f1e8")}</mesh>
        <mesh position={[0, 1.05, 0.5]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.1, 0.1, 0.05]} />{mat("#d94a4a")}</mesh>
        <mesh position={[0.24, 1.12, 0.43]} rotation={[-0.25, 0.4, 0]}><planeGeometry args={[0.24, 0.12]} /><meshStandardMaterial map={badge} roughness={0.3} metalness={0.3} /></mesh>
        {[0.85, 0.7].map((y) => <mesh key={y} position={[0, y, 0.47]}><sphereGeometry args={[0.035, 8, 8]} />{mat("#f6c543")}</mesh>)}
        {/* arms */}
        <group ref={armL} position={[-0.45, 1.25, 0]}><mesh position={[0, -0.28, 0]} castShadow><capsuleGeometry args={[0.1, 0.35, 4, 10]} />{mat(JACKET, 0.5)}</mesh><mesh position={[0, -0.56, 0]}><sphereGeometry args={[0.11, 12, 10]} />{mat(SKIN)}</mesh></group>
        <group ref={armR} position={[0.45, 1.25, 0]}><mesh position={[0, -0.28, 0]} castShadow><capsuleGeometry args={[0.1, 0.35, 4, 10]} />{mat(JACKET, 0.5)}</mesh><mesh position={[0, -0.56, 0]}><sphereGeometry args={[0.11, 12, 10]} />{mat(SKIN)}</mesh></group>
        {/* head */}
        <group ref={head} position={[0, 1.75, 0]}>
          <mesh castShadow><sphereGeometry args={[0.48, 28, 24]} />{mat(SKIN, 0.7)}</mesh>
          <mesh position={[-0.47, 0, 0]}><sphereGeometry args={[0.09, 10, 8]} />{mat(SKIN)}</mesh>
          <mesh position={[0.47, 0, 0]}><sphereGeometry args={[0.09, 10, 8]} />{mat(SKIN)}</mesh>
          <mesh position={[-0.27, -0.08, 0.38]}><sphereGeometry args={[0.07, 10, 8]} /><meshStandardMaterial color="#ff9a9a" transparent opacity={0.7} /></mesh>
          <mesh position={[0.27, -0.08, 0.38]}><sphereGeometry args={[0.07, 10, 8]} /><meshStandardMaterial color="#ff9a9a" transparent opacity={0.7} /></mesh>
          <group ref={eyes} position={[0, 0.1, 0]}>
            {[-0.16, 0.16].map((x) => (
              <group key={x} position={[x, 0, 0.38]}>
                <mesh scale={[1, 1.25, 0.6]}><sphereGeometry args={[0.12, 16, 14]} />{mat("#ffffff", 0.2)}</mesh>
                <mesh position={[0, -0.01, 0.06]} scale={[1, 1.2, 0.6]}><sphereGeometry args={[0.08, 14, 12]} />{mat("#2b1a12", 0.2)}</mesh>
                <mesh position={[0.03, 0.04, 0.11]}><sphereGeometry args={[0.025, 8, 8]} /><meshBasicMaterial color="#ffffff" /></mesh>
              </group>
            ))}
          </group>
          <mesh ref={browL} position={[-0.16, 0.36, 0.38]}><boxGeometry args={[0.16, 0.035, 0.03]} />{mat("#5a3a22")}</mesh>
          <mesh ref={browR} position={[0.16, 0.36, 0.38]}><boxGeometry args={[0.16, 0.035, 0.03]} />{mat("#5a3a22")}</mesh>
          <mesh ref={smile} position={[0, -0.14, 0.43]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.1, 0.022, 8, 16, Math.PI]} />{mat("#7a2e2e")}</mesh>
          <mesh ref={frown} position={[0, -0.2, 0.44]} visible={false}><torusGeometry args={[0.08, 0.02, 8, 16, Math.PI]} />{mat("#7a2e2e")}</mesh>
          <mesh ref={oMouth} position={[0, -0.17, 0.43]} scale={[1, 1.2, 0.5]} visible={false}><sphereGeometry args={[0.07, 12, 10]} />{mat("#5a1d1d")}</mesh>
          {/* hat */}
          <group position={[0, 0.38, 0]} rotation={[-0.08, 0, 0]}>
            <mesh castShadow><cylinderGeometry args={[0.55, 0.55, 0.05, 28]} />{mat(HAT)}</mesh>
            <mesh position={[0, 0.25, 0]} castShadow><cylinderGeometry args={[0.32, 0.34, 0.5, 24]} />{mat(HAT)}</mesh>
            <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.345, 0.345, 0.1, 24]} />{mat("#f6c543")}</mesh>
            <mesh position={[0, 0.28, 0.33]} rotation={[0.2, 0, 0.5]} scale={[0.6, 1, 0.2]}><sphereGeometry args={[0.13, 12, 10]} />{mat("#7ddc6a", 0.4)}</mesh>
            <mesh position={[0, 0.28, 0.35]} rotation={[0, 0, 0.5]}><boxGeometry args={[0.015, 0.2, 0.01]} />{mat("#2f7a2a")}</mesh>
          </group>
        </group>
        <group ref={sparkle} position={[0, 2.6, 0]} visible={false}>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} position={[Math.cos((i / 5) * Math.PI * 2) * 0.7, Math.sin(i) * 0.15, Math.sin((i / 5) * Math.PI * 2) * 0.7]}>
              <octahedronGeometry args={[0.07]} /><meshBasicMaterial color="#ffe066" />
            </mesh>
          ))}
        </group>
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><circleGeometry args={[0.55, 24]} /><meshBasicMaterial color="#000" transparent opacity={0.18} /></mesh>
    </group>
  );
}
