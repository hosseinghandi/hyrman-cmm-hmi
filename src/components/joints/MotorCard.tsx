import { useState } from "react";

import { useWritePLC } from "../../hooks/useWritePLC";
import { PowerIcon } from "../../utilits/getIcon";

import type { PlcAxis } from "../../types/JointST";
import type { JointUnitConfig } from "../../types/jointUnit";

import { convertPosition, convertSpeed } from "../../utilits/unitConversion";

interface MotorCardProps {
  motorNumber: 1 | 2;
  enableMotor: boolean;
  joint: PlcAxis;
  MotorAddressADS: string;
  compact: boolean;
  unitConfig: JointUnitConfig;
}

export function MotorCard({
  motorNumber,
  enableMotor,
  joint,
  MotorAddressADS,
  compact,
  unitConfig,
}: MotorCardProps) {
  const [writing, setWriting] = useState(false);

  const { writePLC, PlcWriteError } = useWritePLC();

  const handleToggleMotor = async () => {
    if (writing) {
      return;
    }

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

  const position = convertPosition(joint.rActualPosition, unitConfig);

  const speed = convertSpeed(joint.rActualVelocity, unitConfig);

  return (
    <div
      className={`
        min-w-0
        rounded-xl
        border
        border-gray-300
        bg-white
        transition-all
        duration-150
        
        ${compact ? "p-3" : "p-4"}
      `}
    >
      {/* HEADER */}
      <div className="flex min-w-0 items-center justify-between">
        <div
          className={`
            flex
            min-w-0
            items-center
            ${compact ? "gap-2" : "gap-3"}
          `}
        >
          <button
            type="button"
            onClick={handleToggleMotor}
            disabled={writing}
            aria-label={
              enableMotor
                ? `Disable motor ${motorNumber}`
                : `Enable motor ${motorNumber}`
            }
            className={`
              group
              relative
              flex
              shrink-0
              items-center
              justify-center
              rounded-full
              transition-all
              duration-200
              disabled:cursor-not-allowed
              disabled:opacity-60
              ${compact ? "h-[34px] w-[34px]" : "h-10 w-10"}
            `}
          >
            <span
              className={`
                absolute
                inset-0
                rounded-full
                transition-all
                duration-200
                ${compact ? "border-[3px]" : "border-4"}
                ${
                  enableMotor
                    ? "border-emerald-200 bg-emerald-400 shadow-[0_0_0_3px_rgba(16,185,129,0.10),0_0_14px_rgba(16,185,129,0.40)]"
                    : "border-slate-200 bg-slate-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.18)]"
                }
                group-hover:scale-105
              `}
            />

            <span
              className={`
                relative
                rounded-full
                ${compact ? "h-3 w-3" : "h-4 w-4"}
                ${
                  enableMotor
                    ? "bg-white/90 shadow-[0_0_7px_rgba(255,255,255,0.9)]"
                    : "bg-white/50"
                }
              `}
            />
          </button>

          <div className="min-w-0">
            <div
              className={`
                truncate
                font-bold
                uppercase
                tracking-wide
                text-slate-800
                ${compact ? "text-[11px]" : "text-xs"}
              `}
            >
              Motor {motorNumber}
            </div>

            <div
              className={`
                flex 
                flex-row
                gap-1
                mt-0.5
                whitespace-nowrap
                font-bold
                uppercase
                tracking-[0.12em]
                ${compact ? "text-[9px]" : "text-[10px]"}
                ${enableMotor ? "text-emerald-600" : "text-slate-400"}
              `}
            >
              {enableMotor ? "ON" : "OFF"}
              <div className="flex shrink-0 items-center">
                <PowerIcon on={joint.bPowerOnDone} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ERROR */}
      {PlcWriteError && (
        <div
          className={`
            rounded-md
            border
            border-red-200
            bg-red-50
            font-medium
            text-red-600
            ${
              compact
                ? "mt-2 px-2 py-1 text-[10px]"
                : "mt-3 px-2.5 py-1.5 text-[11px]"
            }
          `}
        >
          {PlcWriteError}
        </div>
      )}

      {/* POSITION */}
      <div className={compact ? "mt-4" : "mt-5"}>
        <div
          className={`
            font-semibold
            uppercase
            tracking-[0.1em]
            text-gray-600
            ${compact ? "text-[9px]" : "text-[10px]"}
          `}
        >
          Position
        </div>

        <div
          className={`
            mt-1
            truncate
            whitespace-nowrap
            font-semibold
            tabular-nums
            text-gray-600
            ${compact ? "text-base" : "text-lg"}
          `}
        >
          {position.value.toFixed(4)} {position.unit}
        </div>
      </div>

      {/* DIVIDER */}
      <div
        className={`
          border-t
          border-slate-100
          ${compact ? "my-1" : "my-4"}
        `}
      />

      {/* SPEED / CURRENT */}
      <div
        className={`flex justify-between  ${compact ? "items-start flex-col gap-1" : "gap-2"} `}
      >
        <div className={`${compact ? "flex flex-row items-end" : ""} min-w-0`}>
          <div
            className={`
              whitespace-nowrap
              font-semibold
              uppercase
              tracking-[0.1em]
              text-gray-600
              ${compact ? "text-[9px]" : "text-[10px]"}
            `}
          >
            Speed
          </div>

          <div
            className={`
              mt-1
              truncate
              whitespace-nowrap
              font-semibold
              tabular-nums
              text-gray-600
              ${compact ? "text-[10px]  ml-1" : "text-xs"}
            `}
          >
            {speed.value.toFixed(4)} {speed.unit}
          </div>
        </div>
        <div
          className={`min-w-0 ${compact ? "text-left flex flex-row items-end" : "text-right"}`}
        >
          <div
            className={`
              whitespace-nowrap
              font-semibold
              uppercase
              tracking-[0.1em]
              text-gray-600
              ${compact ? "text-[9px] " : "text-[10px]"}
            `}
          >
            Current
          </div>

          <div
            className={`
              mt-1
              truncate
              whitespace-nowrap
              font-semibold
              tabular-nums
              text-gray-600
              ${compact ? "text-[10px]  ml-1" : "text-xs"}
            `}
          >
            {joint.rIq.toFixed(2)} A
          </div>
        </div>
      </div>
    </div>
  );
}
