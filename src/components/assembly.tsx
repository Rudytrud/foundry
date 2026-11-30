"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import type { Group } from "three";

const targets: Array<[number, number, number]> = [
  [-0.55, 0.55, 0],
  [0.55, 0.55, 0],
  [-0.55, -0.55, 0],
  [0.55, -0.55, 0],
  [0, 0, 0.05],
];

const starts: Array<[number, number, number]> = [
  [-1.6, 1.3, -0.4],
  [1.5, 1.1, 0.3],
  [-1.4, -1.2, 0.2],
  [1.45, -1.15, -0.3],
  [0, 0, 1.2],
];

function Piece({ index }: { index: number }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    const group = ref.current;
    if (!group) return;
    const t = Math.min(clock.getElapsedTime() / 2.8, 1);
    const eased = 1 - (1 - t) ** 3;
    const from = starts[index] ?? [0, 0, 0];
    const to = targets[index] ?? [0, 0, 0];
    group.position.set(
      from[0] + (to[0] - from[0]) * eased,
      from[1] + (to[1] - from[1]) * eased,
      from[2] + (to[2] - from[2]) * eased,
    );
  });
  const accent = index === 4;
  return (
    <group ref={ref}>
      <RoundedBox args={accent ? [0.42, 0.42, 0.42] : [0.72, 0.22, 0.22]} radius={0.02} smoothness={3}>
        <meshStandardMaterial
          color={accent ? "#FF5A1F" : "#c9c6be"}
          metalness={accent ? 0.15 : 0.72}
          roughness={accent ? 0.45 : 0.32}
        />
      </RoundedBox>
    </group>
  );
}

function Scene() {
  return (
    <>
      <color attach="background" args={["#F5F4F0"]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 5]} intensity={1.5} />
      <directionalLight position={[-3, -1, 2]} intensity={0.3} />
      {targets.map((_, index) => (
        <Piece key={index} index={index} />
      ))}
    </>
  );
}

export function Assembly() {
  const [live, setLive] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const narrow = window.matchMedia("(max-width: 767px)").matches;
    setLive(!reduce && !narrow);
  }, []);
  if (!live) return <AssemblyStill />;
  return (
    <div className="h-[420px] w-full">
      <Canvas camera={{ position: [0, 0, 4.2], fov: 32 }} dpr={[1, 1.5]}>
        <Scene />
      </Canvas>
    </div>
  );
}

export function AssemblyStill() {
  return (
    <svg viewBox="0 0 320 320" className="h-[420px] w-full" role="img" aria-label="Four parts assembled around a center">
      <rect width="320" height="320" fill="#F5F4F0" />
      <rect x="48" y="48" width="90" height="28" fill="#c9c6be" />
      <rect x="182" y="48" width="90" height="28" fill="#c9c6be" />
      <rect x="48" y="244" width="90" height="28" fill="#c9c6be" />
      <rect x="182" y="244" width="90" height="28" fill="#FF5A1F" />
      <rect x="136" y="136" width="48" height="48" fill="#FF5A1F" />
    </svg>
  );
}
