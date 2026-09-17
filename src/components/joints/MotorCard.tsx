import { useState } from "react";

import { useWritePLC } from "../../hooks/useWritePLC";
import { PowerIcon } from "../../utilits/getIcon";
import type { PlcAxis } from "../../types/JointST";

interface MotorCardProps {
  motorNumber: 1 | 2;
  enableMotor: boolean;
  joint: PlcAxis;
  degree: boolean;
  MotorAddressADS: string;
}

export function MotorCard({
  motorNumber,
  enableMotor,
  joint,
  degree,
  MotorAddressADS,
}: MotorCardProps) {
  const [writing, setWriting] = useState(false);

  const { writePLC, PlcWriteError } = useWritePLC();

  const handleToggleMotor = async () => {
    if (writing) return;

    const newValue = !enableMotor;

    try {
      setWriting(true);
      await writePLC(MotorAddressADS, newValue);
    } catch (error) {
      console.error("Motor write failed:", error);
    } finally {
      setWriting(false);
    }
  };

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
      {/* Header / Motor status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Graphical ON / OFF LED */}
          <button
            type="button"
            onClick={handleToggleMotor}
            disabled={writing}
            aria-label={
              enableMotor
                ? `Disable motor ${motorNumber}`
                : `Enable motor ${motorNumber}`
            }
            className="
              group
              relative
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-full
              transition-all
              duration-200
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            {/* Outer ring */}
            <span
              className={`
                absolute
                inset-0
                rounded-full
                border-4
                transition-all
                duration-200

                ${
                  enableMotor
                    ? `
                      border-emerald-200
                      bg-emerald-400
                      shadow-[0_0_0_3px_rgba(16,185,129,0.10),0_0_16px_rgba(16,185,129,0.45)]
                    `
                    : `
                      border-slate-200
                      bg-slate-300
                      shadow-[inset_0_2px_4px_rgba(0,0,0,0.18)]
                    `
                }

                group-hover:scale-105
              `}
            />

            {/* Inner LED */}
            <span
              className={`
                relative
                h-4
                w-4
                rounded-full
                transition-all
                duration-200

                ${
                  enableMotor
                    ? `
                      bg-white/90
                      shadow-[0_0_8px_rgba(255,255,255,0.9)]
                    `
                    : `
                      bg-white/50
                    `
                }
              `}
            />
          </button>

          {/* Motor name + status */}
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
              Motor {motorNumber}
            </div>

            <div
              className={`
                mt-0.5
                text-[10px]
                font-bold
                uppercase
                tracking-[0.12em]
                whitespace-nowrap

                ${enableMotor ? "text-emerald-600" : "text-slate-400"}
              `}
            >
              {enableMotor ? "ON" : "OFF"}
            </div>
          </div>
        </div>

        {/* Actual power status */}
        <div className="flex items-center">
          <PowerIcon on={joint.bPowerOnDone} />
        </div>
      </div>

      {/* PLC write error */}
      {PlcWriteError && (
        <div
          className="
            mt-3
            rounded-md
            border border-red-200
            bg-red-50
            px-2.5
            py-1.5
            text-[11px]
            font-medium
            text-red-600
          "
        >
          {PlcWriteError}
        </div>
      )}

      {/* Position */}
      <div className="mt-5">
        <div
          className="
            text-[10px]
            font-semibold
            uppercase
            tracking-[0.1em]
            text-gray-600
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
            text-gray-600
            whitespace-nowrap
          "
        >
          {joint.rActualPosition.toFixed(4)}
          {degree ? "°" : "m"}
        </div>
      </div>

      {/* Divider */}
      <div className="my-4 border-t border-slate-100" />

      {/* Speed + Current */}
      <div className="flex flex-wrap gap-3 justify-between">
        <div>
          <div
            className="
              text-[10px]
              font-semibold
              uppercase
              tracking-[0.1em]
              text-gray-600
              whitespace-nowrap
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
              whitespace-nowrap
            "
          >
            {joint.rActualVelocity.toFixed(4)} °/s
          </div>
        </div>

        <div>
          <div
            className="
              text-[10px]
              font-semibold
              uppercase
              tracking-[0.1em]
              text-gray-600
              whitespace-nowrap
            "
          >
            Current
          </div>

          <div
            className="
              mt-1
              text-xs
              font-semibold
              tabular-nums
              text-gray-600
              whitespace-nowrap
            "
          >
            {joint.rIq.toFixed(2)} A
          </div>
        </div>
      </div>
    </div>
  );
}
