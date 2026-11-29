/**
 * TACTIX Physics Foundation (Rapier 3D)
 * Fixed-timestep physics world initialization decoupled from render loop.
 */

import RAPIER from "@dimforge/rapier3d-compat";

let rapierReady = false;
let initPromise: Promise<void> | null = null;

export async function initRapier(): Promise<typeof RAPIER> {
  if (rapierReady) return RAPIER;
  if (!initPromise) {
    initPromise = RAPIER.init().then(() => {
      rapierReady = true;
    });
  }
  await initPromise;
  return RAPIER;
}

export function isRapierReady(): boolean {
  return rapierReady;
}

export interface PhysicsWorldConfig {
  gravity: { x: number; y: number; z: number };
  timestep: number;
}

export class TactixPhysicsWorld {
  public world: RAPIER.World | null = null;
  private gravity: RAPIER.Vector3;
  private timestep: number;

  constructor(config: Partial<PhysicsWorldConfig> = {}) {
    const g = config.gravity || { x: 0.0, y: -9.81, z: 0.0 };
    this.gravity = new RAPIER.Vector3(g.x, g.y, g.z);
    this.timestep = config.timestep || 1 / 60;
  }

  public async initialize(): Promise<void> {
    await initRapier();
    if (!this.world) {
      this.world = new RAPIER.World(this.gravity);
      this.world.timestep = this.timestep;
    }
  }

  public step(): void {
    if (this.world) {
      this.world.step();
    }
  }

  public destroy(): void {
    if (this.world) {
      this.world.free();
      this.world = null;
    }
  }
}
