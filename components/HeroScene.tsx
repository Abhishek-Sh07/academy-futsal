"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import ImageTube from "./ImageTube";

export default function HeroScene() {
  return (
    <div className="absolute inset-0 z-0 opacity-55 sm:opacity-70 md:opacity-100" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0.1, 8.4], fov: 38 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#050505"]} />
        <fog attach="fog" args={["#050505", 8, 18]} />
        <ambientLight intensity={1.5} />
        <directionalLight position={[4, 3, 6]} intensity={1.7} />
        <Suspense fallback={null}>
          <ImageTube />
        </Suspense>
      </Canvas>
    </div>
  );
}
