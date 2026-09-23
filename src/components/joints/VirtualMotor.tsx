import type { JointST } from "../../types/JointST";
import { PowerIcon, VirtualIcon } from "../../utilits/getIcon";

interface VirtualMotorProps {
  virtualMotor: JointST["virtual"];
  degree: boolean;
  setPoint: number;
}

export function VirtualMotor({
  virtualMotor,
  degree,
  setPoint,
}: VirtualMotorProps) {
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
                flex flex-row
                mt-0.5
                text-[10px]
                font-bold
                uppercase
                tracking-[0.12em]
                ${isActive ? "text-sky-600" : "text-slate-400"}
              `}
            >
              <span>Virtual</span>
              <PowerIcon on={virtualMotor.bPowerOnDone} />
            </div>
            {/* Actual power status */}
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
          {virtualMotor.rActualPosition.toFixed(4)}
          {degree ? "°" : ""}
        </div>
      </div>

      {/* Divider */}
      <div className="my-4 border-t border-gray-100" />

      {/* Speed + Current */}
      <div className="flex flex-wrap flex-row gap-2 justify-between">
        <div>
          <div
            className="
              text-[10px]
              font-semibold
              uppercase
              tracking-[0.1em]
              text-gray-600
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
              text-gray-600
            "
          >
            {virtualMotor.rActualVelocity.toFixed(4)}
          </div>
        </div>
        <div>
          <div
            className="
              text-[10px]
              font-semibold
              uppercase
              text-gray-600
            "
          >
            Set point
          </div>

          <div
            className="
              mt-1
              text-xs
              font-semibold
              tabular-nums
              text-gray-600
              tracking-[0.1em]
              text-bold
              text-sky-600
            "
          >
            {setPoint.toFixed(4)}
          </div>
        </div>
      </div>
    </div>
  );
}
