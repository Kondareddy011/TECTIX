import React, { useMemo } from "react";
import * as THREE from "three";

interface PylonProps {
  position: [number, number, number];
  targetPosition?: [number, number, number];
  isNight?: boolean;
}

function FloodlightTower({ position, targetPosition = [0, 0, 0], isNight = true }: PylonProps) {
  const height = 28.0;
  const rackWidth = 8.0;
  const rackHeight = 4.0;

  // Rotation towards pitch center
  const angle = Math.atan2(targetPosition[0] - position[0], targetPosition[2] - position[2]);

  // Procedural soft volumetric light cone
  const coneGeometry = useMemo(() => {
    const geo = new THREE.CylinderGeometry(0.8, 22.0, 52.0, 16, 1, true);
    geo.translate(0, -26.0, 0);
    return geo;
  }, []);

  return (
    <group position={position} rotation={[0, angle, 0]} name="FloodlightTower">
      {/* 4 Steel Lattice Mast Legs */}
      {[-1.1, 1.1].map((lx, lxi) =>
        [-1.1, 1.1].map((lz, lzi) => (
          <mesh key={`leg-${lxi}-${lzi}`} position={[lx * 0.75, height / 2, lz * 0.75]}>
            <cylinderGeometry args={[0.12, 0.24, height, 8]} />
            <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.7} />
          </mesh>
        ))
      )}

      {/* Cross-bracing bands */}
      {[6, 12, 18, 24].map((h, idx) => (
        <mesh key={`brace-${idx}`} position={[0, h, 0]}>
          <boxGeometry args={[2.1 - idx * 0.25, 0.16, 2.1 - idx * 0.25]} />
          <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.6} />
        </mesh>
      ))}

      {/* Head Light Rack Platform angled down at pitch */}
      <group position={[0, height, 0]} rotation={[0.42, 0, 0]}>
        {/* Frame backing */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[rackWidth, rackHeight, 0.4]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.8} />
        </mesh>

        {/* Array of 16 high-output LED floodlight lamp lenses */}
        {[-3.0, -1.0, 1.0, 3.0].map((fx, fi) =>
          [-1.3, -0.4, 0.4, 1.3].map((fy, fyi) => (
            <mesh key={`lamp-${fi}-${fyi}`} position={[fx, fy, 0.22]}>
              <boxGeometry args={[1.1, 0.65, 0.12]} />
              <meshBasicMaterial color={isNight ? "#ffffff" : "#cbd5e1"} />
            </mesh>
          ))
        )}

        {/* SpotLight for localized turf brilliance (active in night mode) */}
        {isNight && (
          <spotLight
            position={[0, 0, 0.4]}
            intensity={18}
            distance={135}
            angle={Math.PI / 4.4}
            penumbra={0.6}
            color="#f8fafc"
          />
        )}

        {/* Soft atmospheric light cone */}
        {isNight && (
          <mesh geometry={coneGeometry} position={[0, 0, 0.3]} rotation={[Math.PI / 2.7, 0, 0]}>
            <meshBasicMaterial
              color="#e2e8f0"
              transparent
              opacity={0.065}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}

interface StadiumLightingProps {
  mode?: "night" | "day";
}

export default function StadiumLighting({ mode = "night" }: StadiumLightingProps) {
  const isNight = mode === "night";

  return (
    <group name="StadiumLighting">
      {/* Ambient and Hemisphere illumination tuned for Intel Iris Xe */}
      <ambientLight intensity={isNight ? 0.68 : 0.95} />
      <hemisphereLight
        args={[isNight ? "#e2e8f0" : "#bae6fd", isNight ? "#020617" : "#14532d", isNight ? 0.6 : 0.75]}
      />

      {/* Primary Key Directional Light with single shadow map for 60 FPS */}
      <directionalLight
        position={isNight ? [38, 58, 48] : [55, 75, 35]}
        intensity={isNight ? 1.5 : 2.2}
        color={isNight ? "#ffffff" : "#fffbeb"}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-55}
        shadow-camera-right={55}
        shadow-camera-top={70}
        shadow-camera-bottom={-70}
        shadow-camera-near={10}
        shadow-camera-far={180}
        shadow-bias={-0.0003}
      />

      {/* Secondary Fill Directional Light */}
      <directionalLight
        position={[-38, 54, -48]}
        intensity={isNight ? 1.1 : 0.8}
        color={isNight ? "#f1f5f9" : "#e0f2fe"}
      />

      {/* 4 Corner Floodlight Masts */}
      {/* North-West Tower */}
      <FloodlightTower position={[-44, 0, -62]} targetPosition={[0, 0, 0]} isNight={isNight} />
      {/* North-East Tower */}
      <FloodlightTower position={[44, 0, -62]} targetPosition={[0, 0, 0]} isNight={isNight} />
      {/* South-West Tower */}
      <FloodlightTower position={[-44, 0, 62]} targetPosition={[0, 0, 0]} isNight={isNight} />
      {/* South-East Tower */}
      <FloodlightTower position={[44, 0, 62]} targetPosition={[0, 0, 0]} isNight={isNight} />
    </group>
  );
}
