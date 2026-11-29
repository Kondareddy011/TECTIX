import React from "react";
import FootballPitch from "./FootballPitch";
import Stadium from "./Stadium";
import StadiumLighting from "./StadiumLighting";

interface EnvironmentProps {
  showStadium?: boolean;
  showLighting?: boolean;
  showMarkings?: boolean;
  showGoals?: boolean;
}

export default function Environment({
  showStadium = true,
  showLighting = true,
  showMarkings = true,
  showGoals = true,
}: EnvironmentProps) {
  return (
    <group name="TactixEnvironment">
      {/* 1. Complete Grass Football Pitch with FIFA Markings & Goals */}
      <FootballPitch showMarkings={showMarkings} showGoals={showGoals} />

      {/* 2. Surrounding 3D Stadium Stands & Digital LED Ribbon Advertising Boards */}
      {showStadium && <Stadium />}

      {/* 3. PBR Stadium Floodlight Towers & Optimized Iris Xe Lighting Setup */}
      {showLighting && <StadiumLighting />}
    </group>
  );
}
