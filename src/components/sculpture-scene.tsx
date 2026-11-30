"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, invalidate, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import {
  CanvasTexture,
  Color,
  ExtrudeGeometry,
  LatheGeometry,
  MathUtils,
  MeshPhysicalMaterial,
  RepeatWrapping,
  Shape,
  Vector2,
  type Group,
} from "three";
import { MODULE_COUNT, moduleDepth, sectorCenter, sectorOutline } from "@/components/sculpture-geometry";

export type SculptureProps = {
  /** true = one finished object, false = exploded into six modules. */
  assembled?: boolean;
  /** Module index 0-5 (see AGENT_MODULES) to light up, or null. */
  highlight?: number | null;
  /** Play the assemble-on-load animation (starts exploded). */
  intro?: boolean;
  /** Subtle pointer-follow camera movement. */
  interactive?: boolean;
};

function brushedTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#b0b0b0";
  g.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y++) {
    const v = 150 + Math.random() * 90;
    g.fillStyle = `rgba(${v},${v},${v},${0.35 + Math.random() * 0.4})`;
    g.fillRect(0, y, 256, 1);
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(0.6, 1.2);
  return t;
}

function moduleGeometry(i: number) {
  const pts = sectorOutline(i).map(([x, y]) => new Vector2(x, y));
  const shape = new Shape(pts);
  const g = new ExtrudeGeometry(shape, {
    depth: moduleDepth(i),
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.055,
    bevelOffset: -0.055,
    bevelSegments: 8,
    curveSegments: 1,
    steps: 1,
  });
  g.computeVertexNormals();
  return g;
}

/** Orange-lacquered domed core, lathed. Axis = Y; rotated to face the camera. */
function coreGeometry() {
  const p: Vector2[] = [];
  p.push(new Vector2(0, 0));
  p.push(new Vector2(0.78, 0));
  p.push(new Vector2(0.84, 0.05));
  p.push(new Vector2(0.84, 0.5));
  for (let k = 0; k <= 14; k++) {
    const a = (k / 14) * (Math.PI / 2);
    p.push(new Vector2(0.84 * Math.cos(a) * 0.98, 0.5 + 0.2 * Math.sin(a)));
  }
  return new LatheGeometry(p, 96);
}

/** Small polished pin on each module. */
function pinGeometry() {
  const p = [new Vector2(0, 0), new Vector2(0.11, 0), new Vector2(0.125, 0.015), new Vector2(0.125, 0.05), new Vector2(0.1, 0.085), new Vector2(0, 0.095)];
  return new LatheGeometry(p, 40);
}

const ease = (u: number) => u * u * (3 - 2 * u);

// Deterministic exploded poses: radial drift, depth and a tilt per module.
const EXPLODE = Array.from({ length: MODULE_COUNT }, (_, i) => {
  const [cx, cy] = sectorCenter(i);
  const len = Math.hypot(cx, cy);
  const dir: [number, number] = [cx / len, cy / len];
  return {
    pos: [dir[0] * 2.6, dir[1] * 2.6, ((i % 3) - 1) * 1.6 + 0.8] as [number, number, number],
    rot: [(((i * 37) % 11) - 5) * 0.12, (((i * 53) % 9) - 4) * 0.14, (i % 2 ? 1 : -1) * 0.9] as [number, number, number],
  };
});

function Modules({ assembled, highlight, intro, interactive, reduced }: Required<SculptureProps> & { reduced: boolean }) {
  const root = useRef<Group>(null);
  const parts = useRef<(Group | null)[]>([]);
  const core = useRef<Group>(null);
  const t = useRef(intro && !reduced ? 0 : assembled ? 1 : 0);
  const hi = useRef(new Array(MODULE_COUNT).fill(0));

  const geoms = useMemo(() => Array.from({ length: MODULE_COUNT }, (_, i) => moduleGeometry(i)), []);
  const coreGeo = useMemo(coreGeometry, []);
  const pinGeo = useMemo(pinGeometry, []);
  const brushed = useMemo(brushedTexture, []);
  const mats = useMemo(
    () =>
      Array.from({ length: MODULE_COUNT }, (_, i) =>
        i % 2 === 0
          ? new MeshPhysicalMaterial({ color: "#ffffff", metalness: 1, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.35, emissive: new Color("#FF5500"), emissiveIntensity: 0 })
          : new MeshPhysicalMaterial({ color: "#d8dadd", metalness: 1, roughness: 0.5, roughnessMap: brushed, anisotropy: 0.85, anisotropyRotation: Math.PI / 2 + i, envMapIntensity: 1.35, emissive: new Color("#FF5500"), emissiveIntensity: 0 }),
      ),
    [brushed],
  );
  const coreMat = useMemo(
    () => new MeshPhysicalMaterial({ color: "#FF5500", metalness: 0.55, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.2, emissive: new Color("#FF3a00"), emissiveIntensity: 0.12 }),
    [],
  );
  const pinMat = useMemo(() => new MeshPhysicalMaterial({ color: "#ffffff", metalness: 1, roughness: 0.05, envMapIntensity: 1.6 }), []);

  useEffect(
    () => () => {
      geoms.forEach((g) => g.dispose());
      coreGeo.dispose();
      pinGeo.dispose();
      brushed.dispose();
      mats.forEach((m) => m.dispose());
      coreMat.dispose();
      pinMat.dispose();
    },
    [geoms, coreGeo, pinGeo, brushed, mats, coreMat, pinMat],
  );

  const target = assembled ? 1 : 0;
  useEffect(() => {
    if (reduced) {
      t.current = target;
      hi.current = hi.current.map((_, i) => (highlight === i ? 1 : 0));
    }
    invalidate();
  }, [target, highlight, reduced]);

  useFrame(({ pointer, clock }, delta) => {
    // wait a beat before the intro assembly so the page's headline lands first
    const live = clock.elapsedTime > (intro ? 0.45 : 0);
    if (!reduced && live) {
      const step = delta / 2.4;
      t.current = MathUtils.clamp(t.current + Math.sign(target - t.current) * Math.min(step, Math.abs(target - t.current)), 0, 1);
    }
    for (let i = 0; i < MODULE_COUNT; i++) {
      const g = parts.current[i];
      if (!g) continue;
      // stagger: each module has its own window inside the global progress
      const local = ease(MathUtils.clamp((t.current * 1.5 - (MODULE_COUNT - 1 - i) * 0.075) / 1, 0, 1));
      const e = EXPLODE[i];
      const h = hi.current[i] ?? 0;
      hi.current[i] = reduced ? h : h + ((highlight === i ? 1 : 0) - h) * (1 - Math.exp(-delta * 8));
      const lift = (hi.current[i] ?? 0) * 0.28;
      g.position.set(e.pos[0] * (1 - local), e.pos[1] * (1 - local), e.pos[2] * (1 - local) + lift);
      g.rotation.set(e.rot[0] * (1 - local), e.rot[1] * (1 - local), e.rot[2] * (1 - local));
      const m = mats[i];
      if (m) m.emissiveIntensity = (hi.current[i] ?? 0) * 0.55;
    }
    if (core.current) {
      const c = ease(MathUtils.clamp(t.current * 1.4 - 0.1, 0, 1));
      core.current.position.z = -2.4 * (1 - c) + 0.0;
      core.current.scale.setScalar(0.35 + 0.65 * c);
    }
    const r = root.current;
    if (r) {
      const k = 1 - Math.exp(-delta * 2.5);
      const tx = interactive && !reduced ? pointer.x * 0.22 : 0;
      const ty = interactive && !reduced ? -pointer.y * 0.12 : 0;
      r.rotation.y += (-0.42 + tx - r.rotation.y) * k;
      r.rotation.x += (0.2 + ty - r.rotation.x) * k;
    }
    if (reduced && (Math.abs(target - t.current) > 0.001)) invalidate();
  });

  return (
    <group ref={root} position={[0, 0.15, 0]}>
      <group position={[0, 0, -0.5]}>
        {geoms.map((geo, i) => {
          const [px, py] = sectorCenter(i);
          return (
            <group key={i} ref={(el) => { parts.current[i] = el; }}>
              <mesh geometry={geo} material={mats[i]} castShadow />
              <mesh geometry={pinGeo} material={pinMat} position={[px, py, moduleDepth(i) + 0.07]} rotation={[Math.PI / 2, 0, 0]} />
            </group>
          );
        })}
        <group ref={core} position={[0, 0, 0]}>
          <mesh geometry={coreGeo} material={coreMat} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.1]} />
        </group>
      </group>
    </group>
  );
}

/** Pull the camera back on narrow canvases so the whole sculpture stays framed. */
function FitCamera({ loose }: { loose: boolean }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const k = Math.min(2.2, Math.max(1, (loose ? 1.75 : 1.15) / aspect));
    camera.position.z = 11 * k;
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height, loose]);
  return null;
}

export default function SculptureScene({ assembled = true, highlight = null, intro = true, interactive = true }: SculptureProps) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    const node = wrapper.current;
    const observer = node ? new IntersectionObserver(([e]) => setVisible(e?.isIntersecting ?? true), { threshold: 0 }) : null;
    if (node && observer) observer.observe(node);
    return () => {
      mq.removeEventListener("change", sync);
      observer?.disconnect();
    };
  }, []);

  return (
    <div ref={wrapper} className="size-full">
      <Canvas
        dpr={[1, 1.6]}
        frameloop={visible ? (reduced ? "demand" : "always") : "never"}
        camera={{ position: [0, 0.2, 11], fov: 30 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        aria-label="The Foundry sculpture: six metallic modules assembling around an orange core"
      >
        <FitCamera loose={!interactive} />
        <ambientLight intensity={0.15} />
        <directionalLight position={[3, 5, 6]} intensity={0.8} color="#fff4e8" />
        <Modules assembled={assembled} highlight={highlight} intro={intro} interactive={interactive} reduced={reduced} />
        <ContactShadows position={[0, -2.55, 0]} opacity={0.5} scale={12} blur={3} far={4} resolution={512} color="#4a1500" frames={1} />
        <Environment resolution={256} frames={1} environmentIntensity={1}>
          <color attach="background" args={["#6f7276"]} />
          {/* neutral studio: big white/cool softboxes read as silver; orange only as side + floor bounce */}
          <Lightformer form="rect" intensity={10} color="#ffffff" position={[5, 3, 4]} scale={[3, 9, 1]} rotation-y={-Math.PI / 3} />
          <Lightformer form="rect" intensity={9} color="#f4f8ff" position={[0, 6, 1]} scale={[12, 3, 1]} rotation-x={Math.PI / 2} />
          <Lightformer form="rect" intensity={5} color="#ffffff" position={[-4, 0, 6]} scale={[2, 8, 1]} rotation-y={Math.PI / 5} />
          <Lightformer form="rect" intensity={2.2} color="#ff6a1a" position={[-7, 1, 1]} scale={[4, 6, 1]} rotation-y={Math.PI / 2.4} />
          <Lightformer form="ring" intensity={1.6} color="#ff8a3d" position={[0, -1, -5]} scale={7} />
          <Lightformer form="rect" intensity={1.6} color="#ff5500" position={[0, -4, 3]} scale={[12, 2, 1]} rotation-x={-Math.PI / 2.4} />
        </Environment>
      </Canvas>
    </div>
  );
}
