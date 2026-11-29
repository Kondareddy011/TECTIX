import React, { useMemo } from "react";
import { pitchTo3D } from "../../data/fallbackFootballData";
import { useTactixStore } from "../../store/useTactixStore";

const STATUS_COLOR = {
  covered: "#10b981",
  caution: "#f59e0b",
  exposed: "#ef4444",
};

export default function HeatmapRenderer() {
  const showHeatmap = useTactixStore((s) => s.showHeatmap);
  const simulationResult = useTactixStore((s) => s.simulationResult);

  // Default tactical defensive block circles (Image 2) if simulation has not generated dynamic heatmap
  const zones = useMemo(() => {
    if (simulationResult?.heatmap_zones?.length) {
      return simulationResult.heatmap_zones;
    }
    return [
      { label: "def_box_left", x: 18, z: 22, radius: 9, status: "exposed" },
      { label: "def_box_center", x: 20, z: 34, radius: 10, status: "exposed" },
      { label: "def_box_right", x: 18, z: 46, radius: 9, status: "exposed" },
      { label: "mid_channel_1", x: 38, z: 26, radius: 8, status: "covered" },
      { label: "mid_channel_2", x: 38, z: 42, radius: 8, status: "covered" },
      { label: "press_core", x: 48, z: 34, radius: 7, status: "caution" },
    ];
  }, [simulationResult]);

  if (!showHeatmap) {
    return null;
  }

  return (
    <group>
      {zones.map((zone) => {
        const [x3d, , z3d] = pitchTo3D(zone.x, zone.z, 0.025);
        const color = STATUS_COLOR[zone.status] || "#f59e0b";
        return (
          <mesh key={zone.label} position={[x3d, 0.025, z3d]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[Math.min(10.5, zone.radius * 0.72), 32]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={zone.status === "exposed" ? 0.26 : 0.16}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
}
