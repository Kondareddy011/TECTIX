import React, { useMemo } from "react";
import * as THREE from "three";

function FloodlightPylon({ position, rotationY = 0 }) {
  const height = 26;
  const rackWidth = 7.5;
  const rackHeight = 3.6;

  // Generate light beam cone geometry
  const coneGeo = useMemo(() => {
    const geo = new THREE.CylinderGeometry(0.8, 18, 42, 16, 1, true);
    geo.translate(0, -21, 0);
    return geo;
  }, []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* 4-leg Steel Truss Pylon */}
      {[-1.2, 1.2].map((x, xi) =>
        [-1.2, 1.2].map((z, zi) => (
          <mesh key={`leg-${xi}-${zi}`} position={[x * 0.7, height / 2, z * 0.7]}>
            <cylinderGeometry args={[0.12, 0.22, height, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.4} />
          </mesh>
        ))
      )}

      {/* Horizontal bracing rings */}
      {[6, 12, 18, 24].map((h, idx) => (
        <mesh key={`brace-${idx}`} position={[0, h, 0]}>
          <boxGeometry args={[2.2 - idx * 0.25, 0.14, 2.2 - idx * 0.25]} />
          <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.5} />
        </mesh>
      ))}

      {/* Floodlight Head Platform */}
      <group position={[0, height, 0]} rotation={[0.42, 0, 0]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[rackWidth, rackHeight, 0.4]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.3} />
        </mesh>

        {/* Array of 12 luminous floodlight fixtures */}
        {[-2.6, -0.9, 0.9, 2.6].map((fx, fi) =>
          [-1.1, 0, 1.1].map((fy, fyi) => (
            <mesh key={`lamp-${fi}-${fyi}`} position={[fx, fy, 0.25]}>
              <boxGeometry args={[1.2, 0.8, 0.15]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          ))
        )}

        {/* Powerful directional spotlight pointing inward onto pitch */}
        <spotLight
          position={[0, 0, 0.5]}
          target-position={[position[0] > 0 ? -30 : 30, 0, position[2] > 0 ? -20 : 20]}
          intensity={14}
          distance={120}
          angle={Math.PI / 4.2}
          penumbra={0.65}
          color="#f8fafc"
          castShadow
        />

        {/* Soft volumetric light cone mesh simulating atmospheric mist */}
        <mesh geometry={coneGeo} position={[0, 0, 0.2]} rotation={[Math.PI / 2.6, 0, 0]}>
          <meshBasicMaterial
            color="#e2e8f0"
            transparent
            opacity={0.065}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}

function Grandstand({ position, rotationY = 0, length = 118, tiers = 12 }) {
  const depth = 22;
  const standHeight = 15;

  const crowdTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");

    // Base stadium concrete
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, 512, 256);

    // Stippled crowd pattern (white, red, blue, navy, yellow spectators)
    const colors = ["#ffffff", "#ef4444", "#3b82f6", "#0284c7", "#f59e0b", "#64748b", "#0f172a"];
    for (let y = 0; y < 256; y += 4) {
      // Row horizontal divider
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, y, 512, 1);

      for (let x = 0; x < 512; x += 4) {
        if (Math.random() > 0.15) {
          ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
          ctx.fillRect(x + 1, y + 1, 3, 3);
        }
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(length / 28, tiers / 4);
    return tex;
  }, [length, tiers]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Slanted tiered seating bank */}
      <mesh position={[0, standHeight / 2, depth / 2]} rotation={[-0.48, 0, 0]} receiveShadow>
        <planeGeometry args={[length, Math.hypot(depth, standHeight)]} />
        <meshStandardMaterial map={crowdTexture} roughness={0.88} metalness={0.05} />
      </mesh>

      {/* Concrete Back Wall */}
      <mesh position={[0, standHeight / 2, depth]}>
        <boxGeometry args={[length, standHeight, 1.2]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>

      {/* Cantilevered Roof Structure */}
      <mesh position={[0, standHeight + 3.5, depth / 2 - 4]} rotation={[-0.08, 0, 0]}>
        <boxGeometry args={[length + 2, 0.45, depth + 8]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* Roof Support Trusses */}
      {[-length / 3, 0, length / 3].map((tx, idx) => (
        <mesh key={`truss-${idx}`} position={[tx, standHeight + 1.8, depth - 2]}>
          <boxGeometry args={[0.35, 3.8, 0.35]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}

      {/* Upper Stadium Floodlight Strip */}
      <mesh position={[0, standHeight + 3.2, 0]}>
        <boxGeometry args={[length * 0.92, 0.25, 0.6]} />
        <meshBasicMaterial color="#f8fafc" />
      </mesh>
    </group>
  );
}

function PerimeterAdBoards() {
  const adCanvas = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, 1024, 64);

    const brands = [
      { name: "TACTIX AI FOOTBALL", color: "#22d3ee", bg: "#083344" },
      { name: "PRECISION ANALYTICS", color: "#10b981", bg: "#064e3b" },
      { name: "RAPIER 3D SIMULATION", color: "#f59e0b", bg: "#78350f" },
      { name: "DEEP TACTICAL INTEL", color: "#a855f7", bg: "#581c87" },
    ];

    const segW = 1024 / brands.length;
    brands.forEach((b, i) => {
      ctx.fillStyle = b.bg;
      ctx.fillRect(i * segW + 2, 4, segW - 4, 56);

      ctx.fillStyle = b.color;
      ctx.font = "bold 20px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(b.name, i * segW + segW / 2, 32);
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(4, 1);
    return tex;
  }, []);

  const boardHeight = 1.05;

  return (
    <group position={[0, boardHeight / 2, 0]}>
      {/* North Touchline Ad Board (+Z) */}
      <mesh position={[0, 0, 36.5]}>
        <boxGeometry args={[112, boardHeight, 0.25]} />
        <meshStandardMaterial map={adCanvas} emissive="#0f172a" emissiveIntensity={0.25} />
      </mesh>

      {/* South Touchline Ad Board (-Z) */}
      <mesh position={[0, 0, -36.5]} rotation={[0, Math.PI, 0]}>
        <boxGeometry args={[112, boardHeight, 0.25]} />
        <meshStandardMaterial map={adCanvas} emissive="#0f172a" emissiveIntensity={0.25} />
      </mesh>

      {/* East Goal-Line Ad Board (+X) */}
      <mesh position={[56.5, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[73, boardHeight, 0.25]} />
        <meshStandardMaterial map={adCanvas} emissive="#0f172a" emissiveIntensity={0.25} />
      </mesh>

      {/* West Goal-Line Ad Board (-X) */}
      <mesh position={[-56.5, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[73, boardHeight, 0.25]} />
        <meshStandardMaterial map={adCanvas} emissive="#0f172a" emissiveIntensity={0.25} />
      </mesh>
    </group>
  );
}

export default function StadiumEnvironment() {
  return (
    <group>
      {/* Perimeter LED Sponsor Ribbon Boards */}
      <PerimeterAdBoards />

      {/* 4 Grandstands Enclosing the Pitch */}
      {/* North Stand */}
      <Grandstand position={[0, 0, 38]} length={118} />
      {/* South Stand */}
      <Grandstand position={[0, 0, -38]} rotationY={Math.PI} length={118} />
      {/* East Stand (behind home goal) */}
      <Grandstand position={[58, 0, 0]} rotationY={-Math.PI / 2} length={82} />
      {/* West Stand (behind away goal) */}
      <Grandstand position={[-58, 0, 0]} rotationY={Math.PI / 2} length={82} />

      {/* 4 Corner Floodlight Towers */}
      {/* North-East Tower */}
      <FloodlightPylon position={[64, 0, 42]} rotationY={-Math.PI * 0.75} />
      {/* South-East Tower */}
      <FloodlightPylon position={[64, 0, -42]} rotationY={-Math.PI * 0.25} />
      {/* North-West Tower */}
      <FloodlightPylon position={[-64, 0, 42]} rotationY={Math.PI * 0.75} />
      {/* South-West Tower */}
      <FloodlightPylon position={[-64, 0, -42]} rotationY={Math.PI * 0.25} />

      {/* Realistic Stadium Pitch Apron Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[145, 105]} />
        <meshStandardMaterial color="#091811" roughness={0.92} metalness={0.05} />
      </mesh>
    </group>
  );
}
