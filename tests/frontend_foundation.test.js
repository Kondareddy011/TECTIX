import test from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";

// Zod schemas validation
const PlayerPositionSchema = z.object({
  id: z.string(),
  team: z.enum(["home", "away", "neutral"]),
  number: z.number().int().min(1).max(99),
  role: z.enum(["goalkeeper", "defender", "midfielder", "forward", "referee"]),
  tactical_role: z.string(),
  x: z.number().min(0).max(105),
  z: z.number().min(0).max(68),
});

const SimulationRequestSchema = z.object({
  tactical_mode: z.enum(["balanced", "attacking", "defensive", "counter", "pressing"]).default("balanced"),
  home_formation: z.string().default("4-3-3"),
  away_formation: z.string().default("4-3-3"),
  duration_seconds: z.number().min(5).max(120).default(15),
});

test("Frontend Foundation: PlayerPositionSchema parses valid player data", () => {
  const samplePlayer = {
    id: "H01",
    team: "home",
    number: 1,
    role: "goalkeeper",
    tactical_role: "GK",
    x: 5.5,
    z: 34.0,
  };
  const parsed = PlayerPositionSchema.parse(samplePlayer);
  assert.equal(parsed.id, "H01");
  assert.equal(parsed.number, 1);
  assert.equal(parsed.tactical_role, "GK");
});

test("Frontend Foundation: PlayerPositionSchema rejects out-of-bounds coordinate", () => {
  const invalidPlayer = {
    id: "H09",
    team: "home",
    number: 9,
    role: "forward",
    tactical_role: "ST",
    x: 120.0, // Exceeds pitch length (105m)
    z: 34.0,
  };
  assert.throws(() => PlayerPositionSchema.parse(invalidPlayer));
});

test("Frontend Foundation: SimulationRequestSchema defaults valid parameters", () => {
  const emptyReq = {};
  const parsed = SimulationRequestSchema.parse(emptyReq);
  assert.equal(parsed.tactical_mode, "balanced");
  assert.equal(parsed.home_formation, "4-3-3");
  assert.equal(parsed.duration_seconds, 15);
});
