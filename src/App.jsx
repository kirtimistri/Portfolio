import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useState, useEffect, useRef, useTransition } from "react";
import { Stars } from "@react-three/drei";
import * as THREE from "three";

import Planet from "./components/Planet";
import Sun from "./components/Sun";
import Rocket from "./components/Rocket";
import Astronaut from "./components/Astronaut";

/* ---------------- CAMERA RIG - INSTANT EARTH ZOOM ---------------- */
function CameraRig({ activePlanet }) {
  const { camera } = useThree();
  const targetPosRef = useRef(new THREE.Vector3());
  const targetLookRef = useRef(new THREE.Vector3());
  
  // 🎯 PERFECT CAMERA POSITIONS
  const cameraData = {
    earth: { 
      pos: [0.2, -0.6, 1.4],    // 👈 PERFECT EARTH ZOOM
      look: [0, 0, 0]           // 👈 LOOKS AT EARTH CENTER
    },
    projects: { pos: [3.8, 1.0, -0.5], look: [2.8, 0.5, -1.5] },
    jupiter: { pos: [-3.2, 0.2, -0.5], look: [-2.8, -0.2, -1.5] },
    saturn: { pos: [5.8, 1.8, 0], look: [5, 1, -2.5] },
    overview: { pos: [0, 4.5, 12], look: [0, 0, 0] }
  };

  // 🔥 INSTANT EARTH POSITION ON MOUNT
  useEffect(() => {
    // Set Earth position IMMEDIATELY
    targetPosRef.current.set(0.2, -0.6, 1.4);
    targetLookRef.current.set(0, 0, 0);
    
    // Force camera to Earth instantly
    camera.position.set(0.2, -0.6, 1.4);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  // Update target when planet changes
  useEffect(() => {
    if (activePlanet && cameraData[activePlanet]) {
      targetPosRef.current.set(...cameraData[activePlanet].pos);
      targetLookRef.current.set(...cameraData[activePlanet].look);
    } else {
      targetPosRef.current.set(...cameraData.overview.pos);
      targetLookRef.current.set(...cameraData.overview.look);
    }
  }, [activePlanet]);

  // Smooth camera movement
  useFrame(() => {
    camera.position.lerp(targetPosRef.current, 0.08);
    camera.lookAt(targetLookRef.current);
  });

  return null;
}

/* ---------------- SCENE ---------------- */
function Scene({ activePlanet, setActivePlanet }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const planets = ["earth", "projects", "jupiter", "saturn"];

  // Auto-rotate planets
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % planets.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <CameraRig activePlanet={activePlanet} />

      <color attach="background" args={["#000011"]} />
      <fogExp2 attach="fog" args={["#000011", 0.015]} />
      
      <Stars radius={300} depth={80} count={15000} factor={12} fade speed={1} />

      <ambientLight intensity={1.2} />
      <directionalLight 
        position={[10, 10, 5]} 
        intensity={1.8}
        castShadow
      />

      <Sun scale={1.2} position={[0, 5, -10]} />

      {/* 🚀 ROCKET & ASTRONAUT ON EARTH */}
      <Rocket position={[0.15, -0.55, 0.4]} scale={0.11} />
      <Astronaut position={[-0.15, -0.55, 0.45]} scale={0.011} />

      {/* 🌍 EARTH - MAIN STAR */}
      <Planet
        name="earth"
        index={0}
        activeIndex={activeIndex}
        position={[0, 0, 0]}           // 👈 EARTH AT ORIGIN (0,0,0)
        textureUrl="/textures/earth.jpg"
        isActive={activePlanet === "earth"}
        onSelect={() => setActivePlanet("earth")}
        scale={1.4}
      />

      {/* 🪐 OTHER PLANETS */}
      <Planet
        name="projects"
        index={1}
        activeIndex={activeIndex}
        position={[2.8, 0.5, -1.5]}
        textureUrl="/textures/mars.jpg"
        isActive={activePlanet === "projects"}
        onSelect={() => setActivePlanet("projects")}
      />

      <Planet
        name="jupiter"
        index={2}
        activeIndex={activeIndex}
        position={[-2.8, -0.2, -1.5]}
        textureUrl="/textures/jupiter.jpg"
        hasRings
        isActive={activePlanet === "jupiter"}
        onSelect={() => setActivePlanet("jupiter")}
      />

      <Planet
        name="saturn"
        index={3}
        activeIndex={activeIndex}
        position={[5, 1, -2.5]}
        textureUrl="/textures/saturn.jpg"
        isActive={activePlanet === "saturn"}
        onSelect={() => setActivePlanet("saturn")}
      />
    </>
  );
}

/* ---------------- APP ---------------- */
export default function App() {
  const [activePlanet, setActivePlanet] = useState("earth"); // 🌍 STARTS ON EARTH

  return (
    <div
      style={{ 
        height: "100vh", 
        width: "100vw", 
        background: "black",
        position: "relative",
        overflow: "hidden"
      }}
      onClick={(e) => {
        if (e.target.tagName === "CANVAS") {
          setActivePlanet(null); // 📷 ZOOM OUT OVERVIEW
        }
      }}
    >
      {/* 🎮 LAUNCH BUTTON */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setActivePlanet("earth"); // 🔄 BACK TO EARTH
        }}
        style={{
          position: "absolute",
          top: 25,
          left: 25,
          zIndex: 1000,
          padding: "15px 25px",
          borderRadius: "15px",
          border: "none",
          cursor: "pointer",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          fontWeight: "bold",
          fontSize: "16px",
          boxShadow: "0 10px 30px rgba(102, 126, 234, 0.4)",
          transition: "all 0.3s ease"
        }}
        onMouseEnter={(e) => e.target.style.transform = "scale(1.05)"}
        onMouseLeave={(e) => e.target.style.transform = "scale(1)"}
      >
        🌍 Home / Launch 🚀
      </button>

      {/* 🔥 STARTS PERFECTLY ZOOMED ON EARTH */}
      <Canvas 
        camera={{ 
          position: [0.2, -0.6, 1.4],  // 👈 EXACT EARTH ZOOM POSITION
          fov: 50,
          near: 0.1,
          far: 1000
        }}
        gl={{ 
          antialias: true,
          powerPreference: "high-performance"
        }}
      >
        <Scene activePlanet={activePlanet} setActivePlanet={setActivePlanet} />
      </Canvas>

      {/* 📱 PLANET OVERLAYS */}
      {activePlanet === "projects" && (
        <div style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          background: "rgba(0,0,0,0.95)",
          padding: "50px 70px",
          borderRadius: "25px",
          color: "white",
          textAlign: "center",
          zIndex: 1000,
          backdropFilter: "blur(20px)",
          boxShadow: "0 20px 40px rgba(0,0,0,0.5)"
        }}>
          <h1 style={{ margin: 0, fontSize: "3.5em", color: "#ff6b6b" }}>
            Projects 🚀
          </h1>
          <p style={{ fontSize: "1.6em", marginTop: "25px", opacity: 0.9 }}>
            My awesome portfolio work
          </p>
        </div>
      )}
    </div>
  );
}