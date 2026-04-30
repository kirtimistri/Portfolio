import { useEffect, useState } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export default function Astronaut({
  position,
  scale = 1,
  modelPath = "/models/astronaut.glb",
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
    <group position={position} scale={scale} {...props}>
      {modelScene ? (
        <primitive object={modelScene} />
      ) : (
        <>
          <mesh position={[0, 0.24, 0]}>
            <sphereGeometry args={[0.16, 20, 20]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <capsuleGeometry args={[0.11, 0.26, 6, 12]} />
            <meshStandardMaterial color="#dbeafe" />
          </mesh>
        </>
      )}
    </group>
  );
}