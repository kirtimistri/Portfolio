import { useEffect, useState } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export default function Rocket({
  position,
  scale = 1,
  rocketRef,
  modelPath = "/models/rocket.glb",
  ...props
}) {
  const [modelScene, setModelScene] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const loader = new GLTFLoader();

    loader.load(
      modelPath,
      (gltf) => {
        if (!isMounted) return;
        setModelScene(gltf.scene);
      },
      undefined,
      () => {
        // Keep procedural fallback when model file is missing.
        if (isMounted) setModelScene(null);
      }
    );

    return () => {
      isMounted = false;
    };
  }, [modelPath]);

  return (
    <group ref={rocketRef} position={position} scale={scale} {...props}>
      {modelScene ? (
        <primitive object={modelScene} />
      ) : (
        <>
      <mesh position={[0, 0.35, 0]}>
        <coneGeometry args={[0.18, 0.35, 16]} />
        <meshStandardMaterial color="#e5e7eb" />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.14, 0.14, 0.55, 16]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
      <mesh position={[0, -0.38, 0]}>
        <coneGeometry args={[0.1, 0.22, 12]} />
        <meshStandardMaterial color="#f97316" emissive="#f59e0b" emissiveIntensity={0.6} />
      </mesh>
        </>
      )}
    </group>
  );
}