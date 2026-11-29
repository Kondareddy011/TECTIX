import React, { useMemo, useState } from "react";
import * as THREE from "three";
import { Line, Html } from "@react-three/drei";

/**
 * Standard Regulation Football Pitch Dimensions:
 * X-axis = Pitch width = 68.0m (X ranges from -34.0m to +34.0m)
 * Y-axis = Vertical height (Y=0 is pitch surface, markings at Y=0.02m)
 * Z-axis = Pitch length = 105.0m (Z ranges from -52.5m to +52.5m)
 * Pitch centre = (0, 0, 0)
 */
export const PITCH_CONSTANTS = {
  LENGTH: 105.0,
  WIDTH: 68.0,
  HALF_LENGTH: 52.5,
  HALF_WIDTH: 34.0,
  CENTRE_CIRCLE_RADIUS: 9.15,
  PENALTY_AREA_WIDTH: 40.32, // 16.5m either side of 7.32m goal = 40.32m
  PENALTY_AREA_DEPTH: 16.5,
  GOAL_AREA_WIDTH: 18.32, // 5.5m either side of 7.32m goal = 18.32m
  GOAL_AREA_DEPTH: 5.5,
  PENALTY_SPOT_DISTANCE: 11.0, // 52.5 - 11.0 = 41.5m
  PENALTY_ARC_RADIUS: 9.15,
  CORNER_ARC_RADIUS: 1.0,
  LINE_WIDTH: 0.12, // Standard FIFA 12cm line width
};

function generateArcPoints(
  centerX: number,
  centerZ: number,
  radius: number,
  startAngle: number,
  endAngle: number,
  segments: number = 32
): [number, number, number][] {
  const points: [number, number, number][] = [];
  for (let i = 0; i <= segments; i++) {
    const angle = startAngle + ((endAngle - startAngle) * i) / segments;
    points.push([
      centerX + Math.sin(angle) * radius,
      0.02,
      centerZ + Math.cos(angle) * radius,
    ]);
  }
  return points;
}

interface PitchMarkingsProps {
  color?: string;
  lineWidth?: number;
}

export default function PitchMarkings({
  color = "#ffffff",
  lineWidth = 2.4,
}: PitchMarkingsProps) {
  const {
    HALF_LENGTH: hL,
    HALF_WIDTH: hW,
    CENTRE_CIRCLE_RADIUS: cR,
    PENALTY_AREA_WIDTH: paW,
    PENALTY_AREA_DEPTH: paD,
    GOAL_AREA_WIDTH: gaW,
    GOAL_AREA_DEPTH: gaD,
    PENALTY_SPOT_DISTANCE: psDist,
    PENALTY_ARC_RADIUS: paR,
    CORNER_ARC_RADIUS: crR,
  } = PITCH_CONSTANTS;

  const halfPaW = paW / 2; // 20.16m
  const halfGaW = gaW / 2; // 9.16m
  const northPenaltyZ = -hL + paD; // -36.0m
  const southPenaltyZ = hL - paD; // +36.0m
  const northGoalAreaZ = -hL + gaD; // -47.0m
  const southGoalAreaZ = hL - gaD; // +47.0m
  const northSpotZ = -hL + psDist; // -41.5m
  const southSpotZ = hL - psDist; // +41.5m

  const [hoveredZone, setHoveredZone] = useState<string | null>(null);

  // 1. Outer boundary touchlines and goal lines:
  const boundaryPoints: [number, number, number][] = useMemo(
    () => [
      [-hW, 0.02, -hL],
      [hW, 0.02, -hL],
      [hW, 0.02, hL],
      [-hW, 0.02, hL],
      [-hW, 0.02, -hL],
    ],
    [hW, hL]
  );

  // 2. Halfway line across width at Z = 0
  const halfwayPoints: [number, number, number][] = useMemo(
    () => [
      [-hW, 0.02, 0],
      [hW, 0.02, 0],
    ],
    [hW]
  );

  // 3. Centre circle (R = 9.15m at X=0, Z=0)
  const centreCirclePoints = useMemo(
    () => generateArcPoints(0, 0, cR, 0, Math.PI * 2, 64),
    [cR]
  );

  // 4. North Penalty Area (Z from -52.5 to -36.0, X from -20.16 to +20.16)
  const northPenaltyPoints: [number, number, number][] = useMemo(
    () => [
      [-halfPaW, 0.02, -hL],
      [-halfPaW, 0.02, northPenaltyZ],
      [halfPaW, 0.02, northPenaltyZ],
      [halfPaW, 0.02, -hL],
    ],
    [halfPaW, northPenaltyZ, hL]
  );

  // 5. South Penalty Area (Z from +52.5 to +36.0, X from -20.16 to +20.16)
  const southPenaltyPoints: [number, number, number][] = useMemo(
    () => [
      [-halfPaW, 0.02, hL],
      [-halfPaW, 0.02, southPenaltyZ],
      [halfPaW, 0.02, southPenaltyZ],
      [halfPaW, 0.02, hL],
    ],
    [halfPaW, southPenaltyZ, hL]
  );

  // 6. North Goal Area / Six-Yard Box (Z from -52.5 to -47.0, X from -9.16 to +9.16)
  const northGoalAreaPoints: [number, number, number][] = useMemo(
    () => [
      [-halfGaW, 0.02, -hL],
      [-halfGaW, 0.02, northGoalAreaZ],
      [halfGaW, 0.02, northGoalAreaZ],
      [halfGaW, 0.02, -hL],
    ],
    [halfGaW, northGoalAreaZ, hL]
  );

  // 7. South Goal Area / Six-Yard Box (Z from +52.5 to +47.0, X from -9.16 to +9.16)
  const southGoalAreaPoints: [number, number, number][] = useMemo(
    () => [
      [-halfGaW, 0.02, hL],
      [-halfGaW, 0.02, southGoalAreaZ],
      [halfGaW, 0.02, southGoalAreaZ],
      [halfGaW, 0.02, hL],
    ],
    [halfGaW, southGoalAreaZ, hL]
  );

  // 8. Penalty Arcs (D-Arcs, R = 9.15m from spot, outside penalty box)
  const northArcPoints = useMemo(
    () => generateArcPoints(0, northSpotZ, paR, -0.925, 0.925, 24),
    [northSpotZ, paR]
  );

  const southArcPoints = useMemo(
    () => generateArcPoints(0, southSpotZ, paR, Math.PI - 0.925, Math.PI + 0.925, 24),
    [southSpotZ, paR]
  );

  // 9. Corner Arcs (R = 1.0m inside each of the 4 corners)
  const cornerArcs = useMemo(
    () => [
      generateArcPoints(-hW, -hL, crR, 0, Math.PI / 2, 16),
      generateArcPoints(hW, -hL, crR, -Math.PI / 2, 0, 16),
      generateArcPoints(-hW, hL, crR, Math.PI / 2, Math.PI, 16),
      generateArcPoints(hW, hL, crR, Math.PI, Math.PI * 1.5, 16),
    ],
    [hW, hL, crR]
  );

  return (
    <group name="PitchMarkings">
      {/* Outer Pitch Boundary (Touchlines & Goal lines) */}
      <Line points={boundaryPoints} color={color} lineWidth={lineWidth} />

      {/* Halfway Line */}
      <Line points={halfwayPoints} color={color} lineWidth={lineWidth} />

      {/* Centre Circle (interactive inspection zone) */}
      <group
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredZone("centre");
        }}
        onPointerOut={() => setHoveredZone(null)}
      >
        <Line points={centreCirclePoints} color={color} lineWidth={lineWidth} />
        {/* Centre Spot (radius 0.15m) */}
        <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.15, 24]} />
          <meshBasicMaterial color={color} />
        </mesh>
        {hoveredZone === "centre" && (
          <Html position={[0, 2.2, 0]} center distanceFactor={45} style={{ pointerEvents: "none" }}>
            <div className="px-3 py-1.5 rounded-lg bg-slate-950/90 border border-cyan-400 text-cyan-200 text-xs font-mono font-bold whitespace-nowrap shadow-xl">
              ⚽ Centre Circle: Radius 9.15m · (X: 0, Z: 0)
            </div>
          </Html>
        )}
      </group>

      {/* North Penalty Box & Goal Area */}
      <group
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredZone("north_box");
        }}
        onPointerOut={() => setHoveredZone(null)}
      >
        <Line points={northPenaltyPoints} color={color} lineWidth={lineWidth} />
        <Line points={northGoalAreaPoints} color={color} lineWidth={lineWidth} />
        <Line points={northArcPoints} color={color} lineWidth={lineWidth} />
        {/* North Penalty Spot */}
        <mesh position={[0, 0.025, northSpotZ]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.15, 24]} />
          <meshBasicMaterial color={color} />
        </mesh>
        {hoveredZone === "north_box" && (
          <Html position={[0, 2.2, northSpotZ]} center distanceFactor={45} style={{ pointerEvents: "none" }}>
            <div className="px-3 py-1.5 rounded-lg bg-slate-950/90 border border-emerald-400 text-emerald-200 text-xs font-mono font-bold whitespace-nowrap shadow-xl">
              🥅 North Penalty Area: 40.32m × 16.5m · Spot at (0, -41.5m)
            </div>
          </Html>
        )}
      </group>

      {/* South Penalty Box & Goal Area */}
      <group
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredZone("south_box");
        }}
        onPointerOut={() => setHoveredZone(null)}
      >
        <Line points={southPenaltyPoints} color={color} lineWidth={lineWidth} />
        <Line points={southGoalAreaPoints} color={color} lineWidth={lineWidth} />
        <Line points={southArcPoints} color={color} lineWidth={lineWidth} />
        {/* South Penalty Spot */}
        <mesh position={[0, 0.025, southSpotZ]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.15, 24]} />
          <meshBasicMaterial color={color} />
        </mesh>
        {hoveredZone === "south_box" && (
          <Html position={[0, 2.2, southSpotZ]} center distanceFactor={45} style={{ pointerEvents: "none" }}>
            <div className="px-3 py-1.5 rounded-lg bg-slate-950/90 border border-emerald-400 text-emerald-200 text-xs font-mono font-bold whitespace-nowrap shadow-xl">
              🥅 South Penalty Area: 40.32m × 16.5m · Spot at (0, +41.5m)
            </div>
          </Html>
        )}
      </group>

      {/* 4 Corner Arcs */}
      {cornerArcs.map((arcPoints, index) => (
        <Line key={`corner-arc-${index}`} points={arcPoints} color={color} lineWidth={lineWidth} />
      ))}

      {/* 4 Corner Flags with waving cloth */}
      {[
        [-hW, -hL],
        [hW, -hL],
        [-hW, hL],
        [hW, hL],
      ].map(([flagX, flagZ], idx) => (
        <group key={`corner-flag-${idx}`} position={[flagX, 0, flagZ]}>
          {/* Flagpole: Height 1.55m */}
          <mesh position={[0, 0.775, 0]} castShadow>
            <cylinderGeometry args={[0.025, 0.025, 1.55, 12]} />
            <meshStandardMaterial color="#facc15" roughness={0.3} metalness={0.2} />
          </mesh>
          {/* Flag Cloth (Red) */}
          <mesh position={[0.18, 1.38, 0]}>
            <planeGeometry args={[0.36, 0.24]} />
            <meshStandardMaterial
              color="#ef4444"
              roughness={0.8}
              metalness={0.0}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
