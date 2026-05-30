import * as THREE from "three";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import SolarFlares from "./SolarFlares";

export default function Sun({ position = [0, 0, 0], scale = 1 }) {
  const materialRef = useRef();
  const glowRef = useRef();
  const sunRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // 🌋 animate sun surface
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = t;
    }

    // 🔄 rotate core
    if (sunRef.current) {
      sunRef.current.rotation.y = t * 0.1;
    }

    // 🔥 animate glow
    if (glowRef.current) {
      glowRef.current.rotation.z += 0.001;

      // ✅ IMPORTANT FIX
      glowRef.current.material.uniforms.uTime.value = t;
    }
  });

  return (
    <group position={position} scale={scale}>
      
      {/* 🌋 SUN CORE (REALISTIC SHADER) */}
      <mesh ref={sunRef}>
        <sphereGeometry args={[1, 128, 128]} />
        <shaderMaterial
          ref={materialRef}
          uniforms={{
            uTime: { value: 0 },
          }}
          vertexShader={`
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
            }
          `}
          fragmentShader={`
            uniform float uTime;
            varying vec2 vUv;

            float noise(vec2 p){
              return sin(p.x)*sin(p.y);
            }

            void main() {
              vec2 uv = vUv * 3.0;

              float n = noise(uv + uTime * 0.5);
              float glow = sin((uv.x + uv.y + uTime) * 2.0);

              float intensity = n * 0.5 + glow * 0.5;

              // 🔥 realistic color gradient
              vec3 color = mix(
                vec3(1.0, 0.6, 0.1),
                vec3(1.0, 0.9, 0.5),
                intensity
              );

              // 🌞 subtle pulse
              float pulse = 0.9 + 0.1 * sin(uTime * 1.5);
              color *= pulse;

              gl_FragColor = vec4(color, 1.0);
            }
          `}
        />
      </mesh>

      {/* 🔥 MAIN CORONA GLOW */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[3.2, 64, 64]} />
        <shaderMaterial
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          uniforms={{
            uTime: { value: 0 },
            uColor: { value: new THREE.Color("#b09821") },
          }}
          vertexShader={`
            varying vec3 vNormal;
            void main() {
              vNormal = normalize(normalMatrix * normal);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            uniform float uTime;
            uniform vec3 uColor;
            varying vec3 vNormal;

            void main() {
              float intensity = pow(1.0 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);

              float pulse = 0.8 + 0.2 * sin(uTime * 2.0);
              intensity *= pulse;

              gl_FragColor = vec4(uColor, intensity * 0.4);
            }
          `}
          side={THREE.BackSide}
        />
      </mesh>

      {/* ✨ OUTER SOFT HALO */}
      <mesh>
        <sphereGeometry args={[4.2, 64, 64]} />
        <meshBasicMaterial
          color="#f1bc52"
          transparent
          opacity={0.08}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* 🌋 SOLAR FLARES */}
      <SolarFlares />

      {/* 💡 LIGHT */}
      <pointLight intensity={15 * scale} distance={100 * scale} color="#fff4cc" />
    </group>
  );
}