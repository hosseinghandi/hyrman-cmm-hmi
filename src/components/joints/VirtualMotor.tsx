import type { JointST } from "../../types/JointST";
import { PowerIcon, VirtualIcon } from "../../utilits/getIcon";

interface VirtualMotorProps {
  virtualMotor: JointST["virtual"];
}

export function VirtualMotor({ virtualMotor }: VirtualMotorProps) {
  const isActive = virtualMotor.bPowerOnDone;

  return (
    <div
      className="
        rounded-xl
        border border-gray-300
        bg-white
        p-4
        transition-all
        duration-150
        hover:border-gray-700
        hover:shadow-sm
      "
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Virtual Motor Icon */}
          <div
            className="
              relative
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-full
              border-gray-200
              bg-slate-200
              "
          >
            {/* Virtual axis / cube icon */}
            <VirtualIcon />
          </div>

          {/* Name */}
          <div>
            <div
              className="
                text-[12px]
                font-bold
                uppercase
                tracking-wide
                text-slate-800
              "
            >
              Motor
            </div>

            <div
              className={`
                mt-0.5
                text-[10px]
                font-bold
                uppercase
                tracking-[0.12em]
                ${isActive ? "text-sky-600" : "text-slate-400"}
              `}
            >
              Virtual
            </div>
            {/* Actual power status */}
            <div className="flex items-center">
              <PowerIcon on={virtualMotor.bPowerOnDone} />
            </div>
          </div>
        </div>
      </div>

      {/* Position */}
      <div className="mt-5">
        <div
          className="
            text-[10px]
            font-semibold
            uppercase
            tracking-[0.1em]
            text-gray-700
          "
        >
          Position
        </div>

        <div
          className="
            mt-1
            text-lg
            font-semibold
            tabular-nums
            text-gray-800
          "
        >
          {virtualMotor.rActualPosition.toFixed(1)}°
        </div>
      </div>

      {/* Divider */}
      <div className="my-4 border-t border-gray-100" />

      {/* Speed + Current */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <div
            className="
              text-[10px]
              font-semibold
              uppercase
              tracking-[0.1em]
              text-gray-700
            "
          >
            Speed
          </div>

          <div
            className="
              mt-1
              text-xs
              font-semibold
              tabular-nums
              text-gray-700
            "
          >
            {virtualMotor.rActualVelocity.toFixed(1)}
          </div>
        </div>
      </div>
    </div>
  );
}
