/**
 * TACTIX Zod Schemas for Runtime Data Validation & Type Safety
 */

import { z } from "zod";

export const PlayerPositionSchema = z.object({
  id: z.string(),
  team: z.enum(["home", "away", "neutral"]),
  number: z.number().int().min(1).max(99),
  role: z.enum(["goalkeeper", "defender", "midfielder", "forward", "referee"]),
  tactical_role: z.string(),
  x: z.number().min(0).max(105),
  z: z.number().min(0).max(68),
  attributes: z.object({
    speed: z.number().min(0).max(100).default(75),
    passing: z.number().min(0).max(100).default(75),
    defending: z.number().min(0).max(100).default(75),
    stamina: z.number().min(0).max(100).default(80),
  }).optional(),
});

export type PlayerPosition = z.infer<typeof PlayerPositionSchema>;

export const FormationSchema = z.object({
  id: z.string(),
  name: z.string(),
  formation_type: z.string(),
  description: z.string(),
  is_default: z.boolean().default(false),
  players: z.array(PlayerPositionSchema).length(11),
});

export type Formation = z.infer<typeof FormationSchema>;

export const SimulationRequestSchema = z.object({
  scenario_id: z.string().optional(),
  tactical_mode: z.enum(["balanced", "attacking", "defensive", "counter", "pressing"]).default("balanced"),
  home_formation: z.string().default("4-3-3"),
  away_formation: z.string().default("4-3-3"),
  duration_seconds: z.number().min(5).max(120).default(15),
});

export type SimulationRequest = z.infer<typeof SimulationRequestSchema>;

export const TechniqueSchema = z.object({
  id: z.string(),
  category_code: z.string(),
  name: z.string(),
  difficulty: z.enum(["Fundamental", "Intermediate", "Advanced"]),
  description: z.string().optional(),
});

export type Technique = z.infer<typeof TechniqueSchema>;
