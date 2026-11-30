"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { ExtrudeGeometry, Shape, type Group } from "three";

/** Forged "F" monogram outline, in arbitrary units (stem 1 wide). */
function createFGeometry() {
  const s = new Shape();
  s.moveTo(0, 0);
  s.lineTo(1.05, 0);
  s.lineTo(1.05, 1.55);
  s.lineTo(2.55, 1.55);
  s.lineTo(2.55, 2.5);
  s.lineTo(1.05, 2.5);
  s.lineTo(1.05, 3.05);
  s.lineTo(3.2, 3.05);
  s.lineTo(3.2, 4.05);
  s.lineTo(0, 4.05);
  s.closePath();
  const geometry = new ExtrudeGeometry(s, {
    depth: 0.9,
    bevelEnabled: true,
    bevelThickness: 0.22,
    bevelSize: 0.2,
    bevelSegments: 10,
    curveSegments: 12,
  });
  geometry.center();
  return geometry;
}

function Monogram({ animate }: { animate: boolean }) {
  const group = useRef<Group>(null);
  const geometry = useMemo(createFGeometry, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ pointer, clock }, delta) => {
    const g = group.current;
    if (!g) return;
    const t = animate ? clock.elapsedTime : 0;
    const targetY = -0.55 + Math.sin(t * 0.35) * 0.35 + (animate ? pointer.x * 0.3 : 0);
    const targetX = 0.08 + (animate ? -pointer.y * 0.18 : 0);
    const k = 1 - Math.exp(-delta * 3);
    g.rotation.y += (targetY - g.rotation.y) * k;
    g.rotation.x += (targetX - g.rotation.x) * k;
    g.position.y = animate ? Math.sin(t * 0.8) * 0.06 : 0;
  });

  return (
    <group ref={group} position={[0, 0.1, 0]}>
      <mesh geometry={geometry} castShadow>
        <meshPhysicalMaterial
          color="#0b0b0a"
          metalness={0.25}
          roughness={0.18}
          clearcoat={1}
          clearcoatRoughness={0.06}
          reflectivity={0.6}
          envMapIntensity={1.4}
        />
      </mesh>
    </group>
  );
}

export default function HeroScene() {
  const wrapper = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    const node = wrapper.current;
    const observer = node
      ? new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? true), { threshold: 0 })
      : null;
    if (node && observer) observer.observe(node);
    return () => {
      mq.removeEventListener("change", sync);
      observer?.disconnect();
    };
  }, []);

  return (
    <div ref={wrapper} className="size-full">
      <Canvas
        shadows={false}
        dpr={[1, 1.75]}
        frameloop={visible ? (reduced ? "demand" : "always") : "never"}
        camera={{ position: [0, 0.2, 9], fov: 30 }}
        gl={{ antialias: true, alpha: true }}
        aria-label="A polished black F monogram, slowly rotating"
      >
        <ambientLight intensity={0.25} />
        <Monogram animate={!reduced} />
        <ContactShadows position={[0, -2.55, 0]} opacity={0.35} scale={14} blur={2.8} far={4.5} resolution={512} color="#0E0E0C" frames={1} />
        <Environment resolution={256} frames={1} environmentIntensity={1}>
          <color attach="background" args={["#d9d5cc"]} />
          <Lightformer form="rect" intensity={4} position={[-5, 3, 3]} scale={[8, 3, 1]} rotation-y={Math.PI / 3} />
          <Lightformer form="rect" intensity={3} position={[5, 1, 4]} scale={[4, 8, 1]} rotation-y={-Math.PI / 3} />
          <Lightformer form="ring" intensity={2.5} position={[0, 5, -3]} scale={5} rotation-x={Math.PI / 2} />
          <Lightformer form="rect" intensity={1.5} position={[0, -4, 3]} scale={[10, 1.5, 1]} rotation-x={-Math.PI / 2.4} />
        </Environment>
      </Canvas>
    </div>
  );
}
