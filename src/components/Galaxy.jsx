import Planet from "./Planet";

export default function Galaxy() {
  return (
    <>
      {/* ☀️ Sun */}
      <mesh>
  <sphereGeometry args={[2.2, 64, 64]} />
  <meshBasicMaterial color="blue" transparent opacity={0.2} />
</mesh>

      {/* 🌍 Earth */}
      <Planet position={[4, 0, 0]} size={1.5} color="blue" speed={0.01} />

      {/* 🔴 Mars */}
      <Planet position={[7, 0, 0]} size={1} color="red" speed={0.008} />

      {/* 🟠 Jupiter */}
      <Planet position={[10, 0, 0]} size={2} color="orange" speed={0.006} />

      {/* 🟡 Saturn */}
      <Planet position={[13, 0, 0]} size={1.8} color="gold" speed={0.005} />
    </>
  );
}