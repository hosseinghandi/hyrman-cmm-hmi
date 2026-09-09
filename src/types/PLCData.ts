import type { AxisControlST } from "./AxisControlST";
import type { JointST } from "./JointST";
import type { SensorsST } from "./SensorsST";

export interface PlcData {
  joints: JointST[];
  sensors: SensorsST[];
  axisCtrl: AxisControlST[];
}
