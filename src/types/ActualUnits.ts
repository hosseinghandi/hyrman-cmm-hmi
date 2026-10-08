import type { JointST } from "./JointST";
import type { PlcData } from "./PLCData";

export interface ActualJoint {
  index: number;

  joint: JointST;

  sensors: NonNullable<PlcData["sensors"]>[number];

  ethercat: NonNullable<PlcData["ethercat"]>[number];

  axisControl: NonNullable<PlcData["axisControl"]>[number];

  sJointDiag: string;

  sJointErrorAct: boolean;
}
