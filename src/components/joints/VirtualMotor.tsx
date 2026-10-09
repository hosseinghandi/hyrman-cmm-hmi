import type { JointST } from "../../types/JointST";
import type { JointUnitConfig } from "../../types/jointUnit";

import { convertPosition, convertSpeed } from "../../utilits/unitConversion";

import { PowerIcon, VirtualIcon } from "../../utilits/getIcon";

interface VirtualMotorProps {
  virtualMotor: JointST["virtual"];
  setPoint: number;
  compact: boolean;
  unitConfig: JointUnitConfig;
}

export function VirtualMotor({
  virtualMotor,
  setPoint,
  compact,
  unitConfig,
}: VirtualMotorProps) {
  const position = convertPosition(virtualMotor.rActualPosition, unitConfig);

  const speed = convertSpeed(virtualMotor.rActualVelocity, unitConfig);

  const convertedSetPoint = convertPosition(setPoint, unitConfig);

  const isActive = virtualMotor.bPowerOnDone;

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
          <div
            className={`
              relative
              flex
              shrink-0
              items-center
              justify-center
              rounded-full
              bg-slate-200
              ${compact ? "h-[34px] w-[34px]" : "h-10 w-10"}
            `}
          >
            <VirtualIcon />
          </div>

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
              Motor
            </div>

            <div
              className={`
                mt-0.5
                flex
                items-center
                whitespace-nowrap
                font-bold
                uppercase
                tracking-[0.12em]
                ${compact ? "gap-0.5 text-[9px]" : "gap-1 text-[10px]"}
                ${isActive ? "text-sky-600" : "text-slate-400"}
              `}
            >
              <span>Virtual</span>

              <PowerIcon on={virtualMotor.bPowerOnDone} />
            </div>
          </div>
        </div>
      </div>

      {/* POSITION */}
      <div className={compact ? "mt-4" : "mt-5"}>
        <div
          className={`
            font-semibold
            uppercase
            tracking-[0.1em]
            text-gray-700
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
          border-gray-100
          ${compact ? "my-1" : "my-4"}
        `}
      />

      {/* SPEED / SET POINT */}
      <div
        className={`flex min-w-0 justify-between gap-2 ${compact ? "flex-col items-start" : ""}`}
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
              ${compact ? "text-[10px] ml-1" : "text-xs"}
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
              ${compact ? "text-[9px]" : "text-[10px]"}
            `}
          >
            Set Point
          </div>

          <div
            className={`
              mt-1
              truncate
              whitespace-nowrap
              font-semibold
              tabular-nums
              text-sky-600
              ${compact ? "text-[10px] ml-1" : "text-xs"}
            `}
          >
            {convertedSetPoint.value.toFixed(4)} {convertedSetPoint.unit}
          </div>
        </div>
      </div>
    </div>
  );
}
