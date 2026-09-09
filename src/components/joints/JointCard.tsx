import type { AxisControlST } from "../../types/AxisControlST";
import type { JointST } from "../../types/JointST";
import type { SensorsST } from "../../types/SensorsST";
// import type { joint } from "../../types/joint";

import { MotorCard } from "./MotorCard";
import { VirtualMotor } from "./VirtualMotor";

interface JointCardProps {
  jointID: number;
  joint: JointST;
  sensors: SensorsST;
  control: AxisControlST;
}

export function JointCard({
  jointID,
  joint,
  sensors,
  control,
}: JointCardProps) {
  const jointNumber = jointID + 1;

  return (
    <article
      className="
        overflow-hidden
        rounded-lg
        bg-gray-100
        p-4
        shadow-[0_4px_12px_rgba(0,0,0,0.14)]
      "
    >
      {/* Joint header */}
      <div
        className="
          flex
          h-12
          items-center
          border-b
          border-gray-400
          px-3
        "
      >
        <div
          className="
            rounded
            border
            border-gray-400
            px-2
            py-1
          "
        >
          <span
            className="
              text-sm
              font-semibold
              uppercase
              tracking-wide
              text-gray-900
            "
          >
            Joint {jointNumber}
          </span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          {/* <span
            className={`
              h-2
              w-2
              rounded-full
              ${control.bEnableMotor1 ? "animate-pulse bg-emerald-500" : "bg-red-500"}
            `}
          />

          <span
            className={`
              text-[11px]
              font-semibold
              uppercase
              tracking-wide
              ${joint.enabled ? "text-emerald-700" : "text-red-700"}
            `}
          >
            {joint ? "Online" : "Offline"}
          </span> */}
        </div>
      </div>

      {/* Motors */}
      <div
        className="
          grid
          grid-cols-3
          divide-x
          divide-gray-400
        "
      >
        <MotorCard
          motorNumber={1}
          joint={joint.axis1}
          enableMotor={control.bEnableMotor1}
        />
        <MotorCard
          motorNumber={2}
          joint={joint.axis2}
          enableMotor={control.bEnableMotor2}
        />
        <VirtualMotor virtualMotor={joint.virtual} />
      </div>
      {/* 
      

      <div className="border-t border-gray-400">
        {joint || joint.error ? (
          <div className="space-y-1 px-3 py-2">
           
            <div className="flex items-center gap-2">
              <span
                className="
                text-[11px]
                font-semibold
                uppercase
                tracking-wider
                text-gray-500
              "
              >
                INFO
              </span>

              <span className="text-xs text-gray-700">
                {joint.info || "No active information"}
              </span>
            </div>

            
            <div className="flex items-center gap-2">
              <span
                className="
                text-[11px]
                font-semibold
                uppercase
                tracking-wider
                text-gray-500
              "
              >
                ERROR
              </span>

              <span
                className={`
                text-xs
                ${joint.error ? "font-medium text-red-600" : "text-gray-400"}
              `}
              >
                {joint.error || "No active errors"}
              </span>
            </div>
          </div>
        ) : (
          <span
            className="
                text-[11px]
                font-semibold
                uppercase
                tracking-wider
                text-gray-500
              "
          >
            Nothing
          </span>
        )}
      </div> */}
    </article>
  );
}
