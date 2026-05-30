import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useEffect, useMemo, useRef, useState } from "react";

const ORBIT_SPEED = 0.35;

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
    earth: ["#5d9eff", "#7cc3ff", "#63e6be", "#f1f3f5"],
    projects: ["#ffa8a8", "#ffc9c9", "#ff8787", "#fff5f5"],
    jupiter: ["#ffd8a8", "#ffe8cc", "#ffc078", "#fff9db"],
    saturn: ["#fff3bf", "#ffec99", "#fab005", "#fff9db"],
  };

  const colors = palettes[name] || ["#e9ecef", "#dee2e6", "#ced4da", "#f8f9fa"];

  const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  bg.addColorStop(0, colors[0]);
  bg.addColorStop(0.33, colors[1]);
  bg.addColorStop(0.66, colors[2]);
  bg.addColorStop(1, colors[3]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 30; i += 1) {
    const y = (canvas.height / 20) * i + Math.random() * 20;
    const h = 10 + Math.random() * 25;
    ctx.fillStyle = `rgba(255,255,255,${0.2 + Math.random() * 0.3})`;
    ctx.fillRect(0, y, canvas.width, h);
  }

  // Dark bands removed for lighter look

  for (let i = 0; i < 180; i += 1) {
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
  size = 75,
  textureUrl,
  isActive = false,
  onSelect,
  scale = 1,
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
    const orbitRadius = 150 + index * 150;
    const speed = ORBIT_SPEED / (index * 0.5 + 1);
    const phase = index * Math.PI / 3;

    // 🌍 spin (self rotation)
    meshRef.current.rotation.y += 0.002;

    // 🌌 Keep every planet on orbit around the center (Sun at 0,0,0)
    // Vertical orbit (Y-Z plane)
    const y = Math.cos(t * speed + phase) * orbitRadius;
    const z = Math.sin(t * speed + phase) * orbitRadius;
    groupRef.current.position.set(0, y, z);

    // Slight scale highlight for selected planet, without breaking orbit.
    meshRef.current.scale.lerp(
      isActive ? new THREE.Vector3(1.2, 1.2, 1.2) : new THREE.Vector3(1, 1, 1),
      0.06
    );
  });

  return (
    <group ref={groupRef}>
      <mesh
        ref={meshRef}
        name={name}
        scale={scale}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(name);
        }}
      >
        <sphereGeometry args={[size, 64, 64]} />
        <meshPhysicalMaterial
  map={texture}
  emissive={name === "earth" ? "#4466ff" : "#555555"}
  emissiveIntensity={name === "earth" ? 0.65 : 0.4}
  roughness={0.45}
  metalness={0.08}
  clearcoat={0.35}
  clearcoatRoughness={0.15}
  envMapIntensity={1.8}
/>
      </mesh>
    </group>
  );
}