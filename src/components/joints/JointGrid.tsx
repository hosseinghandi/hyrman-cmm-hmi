import type { AxisControlST } from "../../types/AxisControlST";
import type { JointST } from "../../types/JointST";
import type { SensorsST } from "../../types/SensorsST";
import { JointCard } from "./JointCard";

interface JointGridProps {
  joints: JointST[];
  sensors: SensorsST[];
  axisControl: AxisControlST[];
}

export function JointGrid({ joints, sensors, axisControl }: JointGridProps) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {joints.map((joint, index) => (
        <JointCard
          key={`joint-"jointData-"${index}`}
          jointID={index}
          joint={joint}
          sensors={sensors[index]}
          control={axisControl[index]}
        />
      ))}
    </div>
  );
}
