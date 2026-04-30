import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useEffect, useMemo, useRef, useState } from "react";

const ORBIT_SPEED = 0.12;

function createPlanetTexture(name) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    const fallback = new THREE.CanvasTexture(canvas);
    fallback.needsUpdate = true;
    return fallback;
  }

  const palettes = {
    earth: ["#2d6cdf", "#3aa7ff", "#2f9e44", "#dcefff"],
    projects: ["#8a4b2a", "#b65f35", "#d68050", "#f2b078"],
    jupiter: ["#a8703e", "#c88d57", "#e1b17a", "#f5d2a8"],
    saturn: ["#9d8a5a", "#c7b27a", "#dbc78f", "#f2e2b6"],
  };

  const colors = palettes[name] || ["#4b5d7a", "#7387a6", "#9bb1d1", "#c6d4ea"];

  const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  bg.addColorStop(0, colors[0]);
  bg.addColorStop(0.33, colors[1]);
  bg.addColorStop(0.66, colors[2]);
  bg.addColorStop(1, colors[3]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 24; i += 1) {
    const y = (canvas.height / 18) * i + Math.random() * 16;
    const h = 8 + Math.random() * 18;
    ctx.fillStyle = `rgba(255,255,255,${0.1 + Math.random() * 0.2})`;
    ctx.fillRect(0, y, canvas.width, h);
  }

  // Add darker bands so texture details are visible from far camera distances.
  for (let i = 0; i < 16; i += 1) {
    const y = (canvas.height / 16) * i + Math.random() * 10;
    const h = 6 + Math.random() * 14;
    ctx.fillStyle = `rgba(0,0,0,${0.08 + Math.random() * 0.12})`;
    ctx.fillRect(0, y, canvas.width, h);
  }

  for (let i = 0; i < 140; i += 1) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const r = Math.random() * 4 + 1;
    ctx.beginPath();
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.18})`;
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export default function Planet({
  name,
  index,
  position = [0, 0, 0],
  size = 0.65,
  textureUrl,
  isActive = false,
  onSelect,
}) {
  const meshRef = useRef();
  const groupRef = useRef();
  const fallbackTexture = useMemo(() => createPlanetTexture(name), [name]);
  const [texture, setTexture] = useState(fallbackTexture);

  useEffect(() => {
    let isMounted = true;
    const loader = new THREE.TextureLoader();

    loader.load(
      textureUrl,
      (loadedTexture) => {
        if (!isMounted) return;
        loadedTexture.colorSpace = THREE.SRGBColorSpace;
        loadedTexture.wrapS = THREE.RepeatWrapping;
        loadedTexture.wrapT = THREE.RepeatWrapping;
        loadedTexture.needsUpdate = true;
        setTexture(loadedTexture);
      },
      undefined,
      () => {
        // Keep generated fallback texture if local file is missing.
        if (isMounted) setTexture(fallbackTexture);
      }
    );

    return () => {
      isMounted = false;
    };
  }, [textureUrl, fallbackTexture]);

  useFrame(({ clock }) => {
    if (!meshRef.current || !groupRef.current) return;

    const t = clock.getElapsedTime();
    const orbitRadius = 3 + index * 2.7;
    const speed = ORBIT_SPEED;
    const phase = index * Math.PI / 4;

    // 🌍 spin (self rotation)
    meshRef.current.rotation.y += 0.002;

    // 🌌 Keep every planet on orbit around the center.
    const y = Math.cos(t * speed + phase) * orbitRadius;
    const z = Math.sin(t * speed + phase) * orbitRadius;
    groupRef.current.position.lerp(new THREE.Vector3(0, y, z), 0.05);

    // Slight scale highlight for selected planet, without breaking orbit.
    meshRef.current.scale.lerp(
      isActive ? new THREE.Vector3(1.2, 1.2, 1.2) : new THREE.Vector3(1, 1, 1),
      0.06
    );
  });

  return (
    <group ref={groupRef} position={position}>
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(name);
        }}
      >
        <sphereGeometry args={[size, 64, 64]} />
        <meshStandardMaterial map={texture} roughness={0.8} metalness={0.05} />
      </mesh>
    </group>
  );
}