import type { AxisControlST } from "../../types/AxisControlST";
import type { JointST } from "../../types/JointST";
import type { SensorsST } from "../../types/SensorsST";
import { SettingsIcon } from "../../utilits/getIcon";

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
  // sensors,
  control,
}: JointCardProps) {
  const jointNumber = jointID + 1;
  const hasError =
    joint.axis1.bErrorActive ||
    joint.axis2.bErrorActive ||
    joint.virtual.bErrorActive;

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
      <div className="flex h-12 w-full flex-row items-center justify-between border-b border-gray-400 px-3">
        <div className="rounded border border-gray-400 px-2 py-1">
          <span className="text-sm font-semibold uppercase tracking-wide text-gray-900">
            Joint {jointNumber}
          </span>
        </div>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-md border border-transparent text-[#17202B] transition-colors hover:bg-gray-200"
          aria-label="Settings"
          title="Settings"
        >
          <SettingsIcon />
        </button>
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
      {/* there should be added what is needed to handel as error and info  */}
      <div className="border-t border-gray-400">
        {hasError ? (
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
                {hasError ?? "No active information"}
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
                ${hasError ? "font-medium text-red-600" : "text-gray-400"}
              `}
              >
                {hasError || "No active errors"}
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
            PLACE HOLDR
          </span>
        )}
      </div>
    </article>
  );
}
