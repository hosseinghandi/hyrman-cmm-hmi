import type { AxisControlST } from "./AxisControlST";
import type { InfoST } from "./infoST";
import type { JointST } from "./JointST";
import type { SensorsST } from "./SensorsST";

export interface PlcData {
  joints: JointST[];
  sensors: SensorsST[];
  axisControl: AxisControlST[];
  info: InfoST | null;
}
