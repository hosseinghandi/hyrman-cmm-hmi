import type { Joint } from "./joint";

export interface Machine {
  name: string;
  connected: boolean;
  joints: Joint[];
  sensors: unknown[];
  control: unknown[];
}
