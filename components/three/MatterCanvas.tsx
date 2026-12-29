"use client";
import { useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { PerspectiveCamera } from "three";
import type { Tier } from "@/hooks/useWebGL";
import { trackPointer } from "@/three/interactions/pointer";
import { MatterWorld } from "@/three/scenes/MatterWorld";

function World({ tier, onReady }: { tier: Tier; onReady: () => void }) {
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);
  const [world, setWorld] = useState<MatterWorld | null>(null);

  // Sampling the particles takes a moment of CPU: let the headline land first.
  useEffect(() => {
    let made: MatterWorld | null = null;
    const id = setTimeout(() => setWorld((made = new MatterWorld(tier))), 60);
    return () => {
      clearTimeout(id);
      made?.dispose();
    };
  }, [tier]);

  useEffect(() => trackPointer(), []);
  useEffect(() => {
    if (!world) return;
    world.resize(size.width, size.height, dpr);
    const h1 = document.querySelector("[data-headline]");
    if (!h1) return;
    const box = h1.getBoundingClientRect();
    world.setHeadline(new DOMRect(box.x, box.y, box.width, box.height));
  }, [world, size, dpr]);
  useEffect(() => {
    if (!world) return;
    // Two frames in, shaders are compiled and the first image is on screen.
    const id = requestAnimationFrame(() => requestAnimationFrame(onReady));
    return () => cancelAnimationFrame(id);
  }, [world, onReady]);

  useFrame(({ gl, camera }, dt) => world?.update(gl, camera as PerspectiveCamera, dt));

  return world ? <primitive object={world.group} /> : null;
}

export default function MatterCanvas({ tier, onReady, onLost }: { tier: Tier; onReady: () => void; onLost: () => void }) {
  return (
    <Canvas
      flat
      linear
      dpr={[1, 1.75]}
      camera={{ fov: 32, near: 0.1, far: 30, position: [0, 0, 6.4] }}
      gl={{ alpha: true, antialias: false, stencil: false, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener("webglcontextlost", onLost, { once: true });
      }}
    >
      <World tier={tier} onReady={onReady} />
    </Canvas>
  );
}
