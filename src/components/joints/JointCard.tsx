import type { AxisControlST } from "../../types/AxisControlST";
import type { JointST } from "../../types/JointST";
import type { SensorsST } from "../../types/SensorsST";
import type { EtherCAT } from "../../types/ethercatST";
import { SettingsIcon } from "../../utilits/getIcon";
import { useWritePLC } from "../../hooks/useWritePLC";

import { MotorCard } from "./MotorCard";
import { VirtualMotor } from "./VirtualMotor";
import { useState } from "react";

interface JointCardProps {
  jointID: number;
  joint: JointST;
  sensors: SensorsST;
  control: AxisControlST;
  degree: boolean;
  sJointDiag: string;
  ethercat: EtherCAT;
  sJointErrorAct: boolean;
}

export function JointCard({
  jointID,
  joint,
  degree,
  control,
  ethercat,
  sJointDiag,
  sJointErrorAct,
}: JointCardProps) {
  const jointNumber = jointID + 1;
  const hasError = sJointErrorAct;
  const [writing, setWriting] = useState(false);
  const { writePLC, PlcWriteError } = useWritePLC();

  const handleSettings = async () => {
    if (writing) return;

    const newValue = !joint.axis1.bConfigMode;

    try {
      setWriting(true);
      await writePLC(
        `gDevices.gJoints[${jointID}].axis1.bConfigMode`,
        newValue,
      );
    } catch (error) {
      console.error("Motor write failed:", error);
    } finally {
      setWriting(false);
    }
  };

  return (
    <article
      className={`
        overflow-hidden
        rounded-xl
        border border-slate-200
        
        shadow-[0_3px_12px_rgba(15,23,42,0.08)]
        ${joint.axis1.bConfigMode ? "bg-yellow-200" : "bg-white"}
      `}
    >
      {/* Header */}
      <div
        className="
          flex h-14
          items-center justify-between
          border-b border-gray-300
          px-4
        "
      >
        {/* Joint selector */}
        <div className="flex flex-row items-center justify-center gap-4">
          <div
            className={`
            flex items-center gap-2
            rounded-lg
            border 
            px-3 py-1.5
            text-sm font-semibold
            uppercase tracking-wide
            text-slate-800
            ${joint.axis1.bConfigMode ? "border" : "border-gray-300"}
          `}
          >
            <span>Joint {jointNumber}</span>
          </div>
        </div>
        <div>
          <div
            className={`flex flex-row items-center justify-center gap-4 
              ${joint.axis1.bConfigMode ? "border rounded-lg px-3" : ""}`}
          >
            {/* Settings */}
            <div>
              <span className="font-semibold">
                {joint.axis1.bConfigMode ? "CONFIG MODE" : ""}
              </span>
            </div>
            <button
              type="button"
              onClick={handleSettings}
              className={`
              flex h-9 w-fit
              items-center justify-center
              rounded-lg
              text-slate-600
              transition-all
              duration-150
              hover:scale-110
              hover:text-slate-900
              active:text-slate-900
              cursor-pointer
            
          `}
              aria-label="Settings"
              title="Enter configuration mode"
            >
              {joint.axis1.bConfigMode ? <span>X</span> : <SettingsIcon />}
            </button>
          </div>
        </div>
      </div>

      {/* PLC write error */}
      {PlcWriteError && (
        <div
          className="
            border-b
            border-red-200
            bg-red-50
            px-4
            py-2
            text-xs
            font-medium
            text-red-600
          "
        >
          {PlcWriteError}
        </div>
      )}

      {/* Motors */}
      <div
        className="
          grid grid-cols-3
          gap-3
          bg-slate-50
          p-3
        "
      >
        <MotorCard
          motorNumber={1}
          joint={joint.axis1}
          enableMotor={control.bEnableMotor1}
          MotorAddressADS={`gHl.AdsCtrl[${jointID}].bEnableMotor1`}
          degree={degree}
        />

        <MotorCard
          motorNumber={2}
          joint={joint.axis2}
          enableMotor={control.bEnableMotor2}
          MotorAddressADS={`gHl.AdsCtrl[${jointID}].bEnableMotor2`}
          degree={degree}
        />

        <VirtualMotor
          virtualMotor={joint.virtual}
          degree={degree}
          setPoint={ethercat.commandSetPoint}
        />
      </div>

      {/* Information / Error */}
      <div
        className={`
          border-t px-4 py-2.5
          ${hasError ? "border-red-200 bg-red-50" : "border-slate-200 bg-white"}
        `}
      >
        <div className="flex items-center gap-2">
          <span
            className={`
              h-2 w-2 shrink-0 rounded-full
              ${
                hasError
                  ? "bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.6)]"
                  : "bg-slate-400"
              }
            `}
          />

          <span
            className={`
              text-[10px]
              font-bold
              uppercase
              tracking-[0.12em]
              ${hasError ? "text-red-600" : "text-slate-500"}
            `}
          >
            {hasError ? "Error" : "Info"}
          </span>

          <span
            className={`
              truncate
              text-xs
              ${hasError ? "font-medium text-red-700" : "text-slate-500"}
            `}
          >
            {hasError
              ? sJointDiag || "Active error"
              : sJointDiag || "No information"}
          </span>
        </div>
      </div>
    </article>
  );
}
