import type { ActualJoint } from "../../types/ActualUnits";
import type { JointUnitConfig, JointUnitsConfig } from "../../types/jointUnit";

import { JointCard } from "./JointCard";

interface JointGridProps {
  actualJoints: ActualJoint[];
  jointUnits: JointUnitsConfig;
}

const DEFAULT_UNIT_CONFIG: JointUnitConfig = {
  type: "rotary",
  unit: "deg",
};

export function JointGrid({ actualJoints, jointUnits }: JointGridProps) {
  //const compact = actualJoints.length > 6;
  const compact = true;
  if (actualJoints.length === 0) {
    return (
      <div className="flex min-h-32 items-center justify-center rounded-lg border border-slate-200 bg-white">
        <span className="text-sm text-slate-400">
          Waiting for joint data...
        </span>
      </div>
    );
  }

  return (
    <div
      className={
        compact
          ? "grid w-full min-w-0 grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
          : "grid w-full min-w-0 grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3"
      }
    >
      {actualJoints.map(
        ({
          index,
          joint,
          sensors,
          ethercat,
          axisControl,
          sJointDiag,
          sJointErrorAct,
        }) => {
          const unitConfig = jointUnits?.[index] ?? DEFAULT_UNIT_CONFIG;

          return (
            <>
              <JointCard
                key={`joint-${index}`}
                jointID={index}
                joint={joint}
                sensors={sensors}
                ethercat={ethercat}
                control={axisControl}
                sJointDiag={sJointDiag}
                sJointErrorAct={sJointErrorAct}
                compact={compact}
                unitConfig={unitConfig}
              />
              <JointCard
                key={`joint-${index}`}
                jointID={index}
                joint={joint}
                sensors={sensors}
                ethercat={ethercat}
                control={axisControl}
                sJointDiag={sJointDiag}
                sJointErrorAct={sJointErrorAct}
                compact={compact}
                unitConfig={unitConfig}
              />
            </>
          );
        },
      )}
    </div>
  );
}
