"use client";

import { useState, useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial, Preload } from "@react-three/drei";
import { useReducedMotion } from "motion/react";
import * as THREE from "three";
import { useWebGLSupport } from "./useWebGLSupport";

const randomInSphere = (numPoints: number, radius: number) => {
  const positions = new Float32Array(numPoints * 3);
  for (let i = 0; i < numPoints; i++) {
    let r = radius * Math.cbrt(Math.random());
    let theta = Math.random() * Math.PI * 2;
    let phi = Math.acos(2 * Math.random() - 1);
    let x = r * Math.sin(phi) * Math.cos(theta);
    let y = r * Math.sin(phi) * Math.sin(theta);
    let z = r * Math.cos(phi);
    positions.set([x, y, z], i * 3);
  }
  return positions;
};

const Stars = (props: any) => {
  const ref = useRef<THREE.Points>(null);
  const [sphere] = useState(() => randomInSphere(5000, 1.2));
  const reducedMotion = useReducedMotion();

  useFrame((_state, delta) => {
    if (ref.current && !reducedMotion) {
      ref.current.rotation.y += delta / 30;
    }
  });

  return (
    <group rotation={[0, 0, 0]}>
      <Points ref={ref} positions={sphere} stride={3} frustumCulled {...props}>
        <PointMaterial
          transparent
          color="#f272c8"
          size={0.002}
          sizeAttenuation={true}
          depthWrite={false}
        />
      </Points>
    </group>
  );
};

const StarsCanvas = () => {
  const webGLSupported = useWebGLSupport();

  if (!webGLSupported) {
    return null;
  }

  return (
    <div className="fixed inset-0 w-full h-full z-[-1]">
      <Canvas camera={{ position: [0, 0, 1] }}>
        <Suspense fallback={null}>
          <Stars />
        </Suspense>

        <Preload all />
      </Canvas>
    </div>
  );
};

export default StarsCanvas;
