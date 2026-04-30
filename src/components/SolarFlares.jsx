import * as THREE from "three";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

export default function SolarFlares() {
  const flareRef = useRef();

  // create particles
  const particleCount = 200;
  const positions = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount; i++) {
    const radius = 1.2 + Math.random() * 0.5;
    const theta = Math.random() * Math.PI * 2;

    positions[i * 3 + 0] = Math.cos(theta) * radius;
    positions[i * 3 + 1] = Math.sin(theta) * radius;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
  }

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (!flareRef.current) return;

    const positions = flareRef.current.geometry.attributes.position.array;

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      // move outward (flare burst)
      positions[i3 + 0] *= 1 + Math.sin(t * 2 + i) * 0.002;
      positions[i3 + 1] *= 1 + Math.sin(t * 2 + i) * 0.002;

      // slight upward motion
      positions[i3 + 2] += Math.sin(t + i) * 0.002;
    }

    flareRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={flareRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>

      <pointsMaterial
        color="#ff6600"
        size={0.05}
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}