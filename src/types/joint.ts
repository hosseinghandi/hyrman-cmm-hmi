import type { Motor } from "./motor";

export interface JointCard {
  id: number;
  motor1: Motor;
  motor2: Motor;
  virtualMotor: Motor;
  enabled: boolean;
  info: string;
  error: string;
}
