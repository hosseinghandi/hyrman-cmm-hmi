import type { PlcData } from "../types/PLCData";
import type { ActualJoint } from "../types/ActualUnits";

export function getActualJoints(
  PLCData: PlcData | null | undefined,
): ActualJoint[] {
  if (!PLCData) {
    return [];
  }

  const joints = PLCData.joints ?? [];
  const sensors = PLCData.sensors ?? [];
  const ethercat = PLCData.ethercat ?? [];
  const axisControl = PLCData.axisControl ?? [];

  const sJointDiag = PLCData.info?.sJointDiag ?? [];

  const sJointErrorAct = PLCData.info?.sJointErrorAct ?? [];

  /*
   * A joint is considered active only when
   * all required PLC arrays contain that joint.
   */
  const count = Math.min(
    joints.length,
    sensors.length,
    ethercat.length,
    axisControl.length,
  );

  return Array.from({ length: count }, (_, index) => ({
    index,

    joint: joints[index],

    sensors: sensors[index],

    ethercat: ethercat[index],

    axisControl: axisControl[index],

    sJointDiag: sJointDiag[index] ?? "",

    sJointErrorAct: sJointErrorAct[index] ?? false,
  }));
}
