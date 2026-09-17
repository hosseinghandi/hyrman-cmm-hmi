import type { JointST } from "../../types/JointST";
import type { PlcData } from "../../types/PLCData";
import { JointCard } from "./JointCard";
import { useMemo } from "react";

interface JointGridProps {
  PLCData: PlcData;
}

export function JointGrid({ PLCData }: JointGridProps) {
  const sensorCount = PLCData.sensors.length;
  const actualJoints: JointST[] = useMemo(
    () => PLCData.joints.slice(0, sensorCount),
    [PLCData.joints, sensorCount],
  );
  console.log(PLCData.info);
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-3  [@media(min-width:1500px)]:grid-cols-3">
      {actualJoints.map((joint: JointST, index: number) => (
        <JointCard
          key={`joint-"jointData-"${index}`}
          jointID={index}
          joint={joint}
          degree={sensorCount === 6 ? true : false}
          sensors={PLCData.sensors[index]}
          ethercat={PLCData.ethercat[index]}
          control={PLCData.axisControl[index]}
          sJointDiag={PLCData?.info?.sJointDiag[index] ?? ""}
          sJointErrorAct={PLCData?.info?.sJointErrorAct[index] ?? false}
        />
      ))}
    </div>
  );
}
