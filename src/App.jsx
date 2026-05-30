import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useState } from "react";
import { Stars } from "@react-three/drei";
import * as THREE from "three";

import Planet from "./components/Planet";
import Sun from "./components/Sun";

/* ---------------- CAMERA RIG - DYNAMIC FOLLOWING ---------------- */
function CameraRig({ activePlanet }) {
  const { camera, scene } = useThree();
  
  // 🎯 CAMERA OFFSETS RELATIVE TO PLANET
   const cameraOffsets = {
     earth: { 
       pos: [0, 50, 18],         // 👈 ADJUSTED FOR SCALE 70
       look: [0, 35, -35] 
     },
     projects: { 
       pos: [0, 40, 15],         // 👈 ADJUSTED FOR SCALE 55
       look: [0, 28, -28] 
     },
     jupiter: { 
       pos: [0, 55, 22],         // 👈 ADJUSTED FOR SCALE 80
       look: [0, 38, -38] 
     },
     saturn: { 
       pos: [0, 50, 18],         // 👈 ADJUSTED FOR SCALE 70
       look: [0, 35, -35] 
     },
     overview: { pos: [0, 600, 900], look: [0, 0, 0] }
   };

  useFrame(() => {
    let planetPos = new THREE.Vector3(0, 0, 0);
    let offset = cameraOffsets.overview;

    if (activePlanet) {
      // Find the planet mesh in the scene
      const planetMesh = scene.getObjectByName(activePlanet);
      if (planetMesh) {
        // Get world position of the planet
        planetMesh.getWorldPosition(planetPos);
        offset = cameraOffsets[activePlanet] || cameraOffsets.overview;
      }
    }

    // Calculate target camera position based on planet position + offset
    const targetPosition = planetPos.clone().add(new THREE.Vector3(...offset.pos));
    const targetLookAt = planetPos.clone().add(new THREE.Vector3(...offset.look));

    // Smoothly move camera
    camera.position.lerp(targetPosition, 0.05);
    
    // Smoothly look at target
    camera.lookAt(targetLookAt);
  });

  return null;
}

/* ---------------- SCENE ---------------- */
function Scene({ activePlanet, setActivePlanet }) {
  return (
    <>
      <CameraRig activePlanet={activePlanet} />

      {/* 🌌 SPACE */}
      <color attach="background" args={["#000011"]} />

      <fogExp2
        attach="fog"
        args={["#000011", 0.0015]}
      />

      {/* ✨ STARS */}
      <Stars
        radius={2000}
        depth={100}
        count={30000}
        factor={18}
        fade
        speed={1}
      />

      {/* 💡 LIGHTS */}
      {/* <ambientLight intensity={50} /> */}

      <pointLight
  position={[0, 0, 0]}
  intensity={45}
  distance={5000}
  decay={0.8}
  // castShadow
/>

      {/* ☀️ SUN */}
      <Sun scale={35} position={[0, 0, 0]} />

      {/* 🌍 PLANETS IN VERTICAL ORBIT */}

      {/* 🌍 EARTH */}
      <Planet
        name="earth"
        index={0}
        textureUrl="/textures/earth.jpg"
        isActive={activePlanet === "earth"}
        onSelect={() => setActivePlanet("earth")}
        scale={23}
      />

      {/* 🪐 PROJECTS */}
      <Planet
        name="projects"
        index={1}
        textureUrl="/textures/mars.jpg"
        isActive={activePlanet === "projects"}
        onSelect={() => setActivePlanet("projects")}
        scale={55}
      />

      {/* 🪐 JUPITER */}
      <Planet
        name="jupiter"
        index={2}
        textureUrl="/textures/jupiter.jpg"
        hasRings
        isActive={activePlanet === "jupiter"}
        onSelect={() => setActivePlanet("jupiter")}
        scale={80}
      />

      {/* 🪐 SATURN */}
      <Planet
        name="saturn"
        index={3}
        textureUrl="/textures/Saturn.jpeg"
        isActive={activePlanet === "saturn"}
        onSelect={() => setActivePlanet("saturn")}
        scale={70}
      />
    </>
  );
}

/* ---------------- APP ---------------- */
export default function App() {
  const [activePlanet, setActivePlanet] =
    useState("earth");

  return (
    <div
      style={{
        height: "100vh",
        width: "100vw",
        background: "black",
        overflow: "hidden",
        position: "relative",
      }}
      // 🌌 CLICK BACKGROUND TO ZOOM OUT
      onClick={(e) => {
        if (e.target.tagName === "CANVAS") {
          setActivePlanet(null);
        }
      }}
    >
      {/* 🚀 HOME BUTTON */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setActivePlanet("earth");
        }}
        style={{
          position: "absolute",
          top: 20,
          left: 20,
          zIndex: 1000,
          padding: "14px 24px",
          borderRadius: "14px",
          border: "none",
          background:
            "linear-gradient(135deg,#667eea,#764ba2)",
          color: "white",
          fontSize: "16px",
          fontWeight: "bold",
          cursor: "pointer",
          boxShadow:
            "0 10px 30px rgba(102,126,234,0.4)",
        }}
      >
        🌍 Home
      </button>

      {/* 🌌 3D WORLD */}
      <Canvas
        camera={{
          position: [0, 600, 900], // 👈 START FAR AWAY FOR ZOOM-IN EFFECT

          // 🎥 HIGHER FOV FOR OVERVIEW
          fov: 45,

          near: 0.1,
          far: 20000,
        }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
        }}
      >
        <Scene
          activePlanet={activePlanet}
          setActivePlanet={setActivePlanet}
        />
      </Canvas>

      {/* 🚀 PROJECTS PANEL */}
      {activePlanet === "projects" && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            padding: "50px 70px",
            borderRadius: "25px",
            background: "rgba(0,0,0,0.92)",
            color: "white",
            zIndex: 1000,
            textAlign: "center",
            backdropFilter: "blur(20px)",
          }}
        >
          <h1
            style={{
              fontSize: "3rem",
              margin: 0,
              color: "#ff6b6b",
            }}
          >
            Projects 🚀
          </h1>

          <p
            style={{
              marginTop: "20px",
              fontSize: "1.3rem",
              opacity: 0.85,
            }}
          >
            Explore my creative universe
          </p>
        </div>
      )}
    </div>
  );
}