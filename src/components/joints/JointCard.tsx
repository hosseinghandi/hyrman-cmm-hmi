import type { Joint } from "../../types/joint";
import { MotorCard } from "./MotorCard";
import { VirtualMotor } from "./VirtualMotor";

interface JointCardProps {
  joint: Joint;
}

export function JointCard({ joint }: JointCardProps) {
  const jointNumber = String(joint.id).padStart(2, "0");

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
          <span
            className={`
              h-2
              w-2
              rounded-full
              ${joint.enabled ? "animate-pulse bg-emerald-500" : "bg-red-500"}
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
            {joint.enabled ? "Online" : "Offline"}
          </span>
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
        <MotorCard motorNumber={1} motor={joint.motor1} />
        <MotorCard motorNumber={2} motor={joint.motor2} />
        <VirtualMotor motor={joint.virtualMotor} />
      </div>

      {/* Status */}

      <div className="border-t border-gray-400">
        {joint.info || joint.error ? (
          <div className="space-y-1 px-3 py-2">
            {/* Info */}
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

            {/* Error */}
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
      </div>
    </article>
  );
}
