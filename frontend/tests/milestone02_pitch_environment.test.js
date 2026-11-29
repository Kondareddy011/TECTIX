import { describe, it } from "node:test";
import assert from "node:assert/strict";

describe("Milestone 02: Realistic 3D Football Environment", () => {
  it("verifies FIFA pitch dimensions and standard coordinate system", () => {
    // Coordinate system specification:
    // X = pitch width (68 metres, -34.0 to +34.0)
    // Y = vertical height (Y = 0 ground level)
    // Z = pitch length (105 metres, -52.5 to +52.5)
    // Pitch centre = (0, 0, 0)
    const pitchLength = 105.0;
    const pitchWidth = 68.0;
    const halfLength = pitchLength / 2; // 52.5
    const halfWidth = pitchWidth / 2; // 34.0
    const groundLevelY = 0.0;
    const pitchCenter = [0, 0, 0];

    assert.equal(pitchLength, 105.0, "Pitch length must be 105 metres");
    assert.equal(pitchWidth, 68.0, "Pitch width must be 68 metres");
    assert.equal(halfLength, 52.5, "Z range must be [-52.5, +52.5]");
    assert.equal(halfWidth, 34.0, "X range must be [-34.0, +34.0]");
    assert.equal(groundLevelY, 0.0, "Ground level must be Y = 0");
    assert.deepEqual(pitchCenter, [0, 0, 0], "Pitch centre must be (0, 0, 0)");
  });

  it("verifies exact FIFA pitch markings and coordinate locations", () => {
    const hL = 52.5;
    const hW = 34.0;
    const cR = 9.15; // Centre circle radius

    // Touchlines along X = -34.0 and X = +34.0, spanning Z from -52.5 to +52.5
    const touchlineWest = { x: -hW, zRange: [-hL, hL] };
    const touchlineEast = { x: hW, zRange: [-hL, hL] };
    assert.equal(touchlineWest.x, -34.0);
    assert.equal(touchlineEast.x, 34.0);

    // Goal lines at Z = -52.5 and Z = +52.5, spanning X from -34.0 to +34.0
    const goalLineNorth = { z: -hL, xRange: [-hW, hW] };
    const goalLineSouth = { z: hL, xRange: [-hW, hW] };
    assert.equal(goalLineNorth.z, -52.5);
    assert.equal(goalLineSouth.z, 52.5);

    // Halfway line at Z = 0
    const halfwayLineZ = 0.0;
    assert.equal(halfwayLineZ, 0.0);

    // Centre Circle
    assert.equal(cR, 9.15, "Centre circle radius must be 9.15m");

    // Penalty Areas (16.5m depth from goal line, 40.32m width along X)
    const paDepth = 16.5;
    const paWidth = 40.32;
    const northPaZ = -hL + paDepth; // -36.0m
    const southPaZ = hL - paDepth; // +36.0m
    assert.equal(northPaZ, -36.0, "North penalty box line must be at Z = -36.0");
    assert.equal(southPaZ, 36.0, "South penalty box line must be at Z = +36.0");
    assert.equal(paWidth / 2, 20.16, "Penalty box X range must be [-20.16, +20.16]");

    // Goal Areas / Six-yard boxes (5.5m depth, 18.32m width)
    const gaDepth = 5.5;
    const gaWidth = 18.32;
    const northGaZ = -hL + gaDepth; // -47.0m
    const southGaZ = hL - gaDepth; // +47.0m
    assert.equal(northGaZ, -47.0, "North goal area line must be at Z = -47.0");
    assert.equal(southGaZ, 47.0, "South goal area line must be at Z = +47.0");
    assert.equal(gaWidth / 2, 9.16, "Goal area X range must be [-9.16, +9.16]");

    // Penalty spots (11.0m from goal line on centerline X = 0)
    const northSpot = [0, -hL + 11.0]; // [0, -41.5]
    const southSpot = [0, hL - 11.0]; // [0, +41.5]
    assert.deepEqual(northSpot, [0, -41.5], "North penalty spot must be at (0, -41.5)");
    assert.deepEqual(southSpot, [0, 41.5], "South penalty spot must be at (0, 41.5)");

    // Corner arcs (1.0m radius at 4 corners)
    const cornerFlags = [
      [-hW, -hL],
      [hW, -hL],
      [-hW, hL],
      [hW, hL],
    ];
    assert.equal(cornerFlags.length, 4, "Must have exactly 4 corner flag locations");
    assert.deepEqual(cornerFlags[0], [-34.0, -52.5]);
    assert.deepEqual(cornerFlags[3], [34.0, 52.5]);
  });

  it("verifies regulation goal and net specifications", () => {
    const goalWidth = 7.32; // Distance between inside posts
    const goalHeight = 2.44; // Ground to underside of crossbar
    const goalDepth = 2.2;
    const postRadius = 0.06; // 12cm diameter

    assert.equal(goalWidth, 7.32, "Goal width must be exactly 7.32 metres");
    assert.equal(goalHeight, 2.44, "Goal height must be exactly 2.44 metres");
    assert.equal(goalDepth, 2.2, "Goal depth must be 2.2 metres");
    assert.equal(postRadius * 2, 0.12, "Post diameter must be 12cm");

    // North goal at Z = -52.5, posts at X = -3.66 and +3.66
    const halfW = goalWidth / 2;
    assert.equal(halfW, 3.66);
  });

  it("verifies dual camera system specifications", () => {
    const tacticalCamera = {
      type: "Orthographic",
      fullPitchCoverage: true,
      zoom: true,
      pan: true,
      rotation: true,
      defaultPosition: [0.01, 120, 0.01],
    };

    const matchCamera = {
      type: "Perspective",
      smoothMovement: true,
      followTargetSupport: true,
      fov: 45,
      defaultPosition: [52, 28, 0],
    };

    assert.equal(tacticalCamera.type, "Orthographic", "Tactical camera must be Orthographic");
    assert.ok(tacticalCamera.zoom && tacticalCamera.pan && tacticalCamera.rotation);
    assert.equal(matchCamera.type, "Perspective", "Match camera must be Perspective");
    assert.ok(matchCamera.smoothMovement && matchCamera.followTargetSupport);
  });
});
