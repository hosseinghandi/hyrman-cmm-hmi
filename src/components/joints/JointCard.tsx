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
        border
        border-gray-700
        bg-white
        shadow-lg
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
        <div className="flex items-center gap-3">
          <div
            className="
              flex
              h-8
              w-8
              items-center
              justify-center
              rounded
              border
              border-gray-300
              bg-gray-50
              text-xs
              font-semibold
            "
          >
            {jointNumber}
          </div>

          <span
            className="
              text-sm
              font-semibold
              uppercase
              tracking-wide
            "
          >
            Joint {jointNumber}
          </span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <span
            className="
              h-2
              w-2
              rounded-full
              bg-green-600
            "
          />

          <span
            className="
              text-[10px]
              font-medium
            "
          >
            ONLINE
          </span>
        </div>
      </div>

      {/* Motor area */}
      <div className="grid grid-cols-3 divide-x divide-gray-400">
        <MotorCard motorNumber={1} motor={joint.motor1} />
        <MotorCard motorNumber={2} motor={joint.motor2} />
        <VirtualMotor motor={joint.virtualMotor} />
      </div>
      <div className="border-t border-gray-400">
        <div className="flex flex-col justify-center px-3 py-2">
          {/* Info */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
              INFO:
            </span>
            <span className="text-xs text-gray-700">{joint.info || "N/A"}</span>
          </div>

          {/* Error */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
              ERROR:
            </span>
            <span
              className={`text-xs ${
                joint.error ? "text-red-600" : "text-gray-400"
              }`}
            >
              {joint.error || "N/A"}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
