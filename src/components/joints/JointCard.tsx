import { useState } from "react";

import type { AxisControlST } from "../../types/AxisControlST";
import type { EtherCAT } from "../../types/ethercatST";
import type { JointST } from "../../types/JointST";
import type { SensorsST } from "../../types/SensorsST";
import type { JointUnitConfig } from "../../types/jointUnit";

import { SettingsIcon } from "../../utilits/getIcon";
import { useWritePLC } from "../../hooks/useWritePLC";

import { MotorCard } from "./MotorCard";
import { VirtualMotor } from "./VirtualMotor";

interface JointCardProps {
  jointID: number;
  joint: JointST;
  sensors: SensorsST;
  control: AxisControlST;
  sJointDiag: string;
  ethercat: EtherCAT;
  sJointErrorAct: boolean;
  compact: boolean;
  unitConfig: JointUnitConfig;
}

export function JointCard({
  jointID,
  joint,
  control,
  ethercat,
  sJointDiag,
  sJointErrorAct,
  compact,
  unitConfig,
}: JointCardProps) {
  const jointNumber = jointID + 1;
  const hasError = sJointErrorAct;

  const [writing, setWriting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const { writePLC, PlcWriteError } = useWritePLC();

  const toggleConfigMode = async () => {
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
      setShowConfirmModal(false);
    }
  };

  const handleSettingsClick = () => {
    if (!joint.axis1.bConfigMode) {
      setShowConfirmModal(true);
    } else {
      toggleConfigMode();
    }
  };

  return (
    <>
      <article
        className={`
          min-w-0
          overflow-hidden
          border
          border-slate-200
          bg-white
          transition-all
          duration-150
          ${
            compact
              ? "rounded-lg shadow-[0_2px_8px_rgba(15,23,42,0.07)]"
              : "rounded-xl shadow-[0_3px_12px_rgba(15,23,42,0.08)]"
          }
          ${joint.axis1.bConfigMode ? "border-yellow-400 bg-yellow-200" : ""}
        `}
      >
        {/* HEADER */}
        <div
          className={`
            flex
            items-center
            justify-between
            border-b
            border-gray-300
            ${compact ? "h-10 px-1.5" : "h-14 px-4"}
          `}
        >
          <div className="flex min-w-0 items-center gap-2">
            <div
              className={`
                flex
                items-center
                border-b
                border-gray-300
                font-semibold
                uppercase
                tracking-wide
                text-slate-800
                ${compact ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm"}
              `}
            >
              Joint {jointNumber}
            </div>
          </div>

          <div
            className={`
              flex
              items-center
              justify-center
              ${
                joint.axis1.bConfigMode
                  ? "rounded-lg border border-yellow-500 bg-yellow-100"
                  : ""
              }
              ${compact ? "gap-2 px-1.5" : "gap-3 px-2"}
            `}
          >
            {joint.axis1.bConfigMode && (
              <span
                className={`
                  whitespace-nowrap
                  font-semibold
                  text-yellow-800
                  ${compact ? "text-[10px]" : "text-xs"}
                `}
              >
                CONFIG MODE
              </span>
            )}

            <button
              type="button"
              onClick={handleSettingsClick}
              disabled={writing}
              aria-label={
                joint.axis1.bConfigMode
                  ? "Exit configuration mode"
                  : "Enter configuration mode"
              }
              className={`
                flex
                items-center
                justify-center
                rounded-lg
                text-slate-600
                transition-all
                duration-150
                hover:scale-110
                hover:text-slate-900
                disabled:cursor-not-allowed
                disabled:opacity-50
                ${compact ? "h-8 w-8" : "h-9 w-9"}
              `}
            >
              {joint.axis1.bConfigMode ? (
                <span
                  className={`
                    font-bold
                    ${compact ? "text-base" : "text-lg"}
                  `}
                >
                  ×
                </span>
              ) : (
                <SettingsIcon />
              )}
            </button>
          </div>
        </div>

        {/* PLC ERROR */}
        {PlcWriteError && (
          <div
            className={`
              border-b
              border-red-200
              bg-red-50
              font-medium
              text-red-600
              ${compact ? "px-3 py-1.5 text-[11px]" : "px-4 py-2 text-xs"}
            `}
          >
            {PlcWriteError}
          </div>
        )}

        {/* MOTORS */}
        <div
          className={`
            grid
            grid-cols-3
            bg-slate-50
            ${compact ? "gap-2 p-2" : "gap-3 p-3"}
          `}
        >
          <MotorCard
            motorNumber={1}
            joint={joint.axis1}
            enableMotor={control.bEnableMotor1}
            MotorAddressADS={`gHl.AdsCtrl[${jointID}].bEnableMotor1`}
            compact={compact}
            unitConfig={unitConfig}
          />

          <MotorCard
            motorNumber={2}
            joint={joint.axis2}
            enableMotor={control.bEnableMotor2}
            MotorAddressADS={`gHl.AdsCtrl[${jointID}].bEnableMotor2`}
            compact={compact}
            unitConfig={unitConfig}
          />

          <VirtualMotor
            virtualMotor={joint.virtual}
            setPoint={ethercat.commandSetPoint}
            compact={compact}
            unitConfig={unitConfig}
          />
        </div>

        {/* STATUS */}
        <div
          className={`
            border-t
            ${
              hasError
                ? "border-red-200 bg-red-50"
                : "border-slate-200 bg-white"
            }
            ${compact ? "px-3 py-1" : "px-4 py-2.5"}
          `}
        >
          <div
            className={`
              flex
              min-w-0
              items-center
              ${compact ? "gap-1.5" : "gap-2"}
            `}
          >
            <span
              className={`
                shrink-0
                rounded-full
                ${compact ? "h-1.5 w-1.5" : "h-2 w-2"}
                ${
                  hasError
                    ? "bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.6)]"
                    : "bg-slate-400"
                }
              `}
            />

            <span
              className={`
                shrink-0
                font-bold
                uppercase
                tracking-[0.12em]
                ${compact ? "text-[9px]" : "text-[10px]"}
                ${hasError ? "text-red-600" : "text-slate-500"}
              `}
            >
              {hasError ? "Error" : "Info"}
            </span>

            <span
              className={`
                min-w-0
                truncate
                ${compact ? "text-[11px]" : "text-xs"}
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

      {/* CONFIRMATION MODAL (Matching ResetErrorModal styling, no backdrop blur) */}
      {showConfirmModal && (
        <div
          className="
            fixed
            inset-0
            z-50
            flex
            items-center
            justify-center
            bg-black/25
            px-4
          "
          onMouseDown={() => setShowConfirmModal(false)}
        >
          <div
            className="
              w-full
              max-w-[500px]
              overflow-hidden
              rounded-lg
              bg-white
              shadow-xl
            "
            onMouseDown={(event) => event.stopPropagation()}
          >
            {/* Content */}
            <div className="px-4 pt-5 pb-4">
              <div className="flex items-center gap-3">
                {/* Info / Warning Icon */}
                <div
                  className="
                    flex
                    h-9
                    w-9
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    bg-[#FEF3C7]
                  "
                >
                  <span className="text-sm font-semibold text-[#D97706]">
                    !
                  </span>
                </div>

                {/* Title */}
                <h2 className="text-sm font-semibold text-[#17202B]">
                  Activate Configuration Mode?
                </h2>
              </div>

              <div className="mt-4">
                <p className="text-sm text-[#687584]">
                  Are you sure you want to activate configuration mode for{" "}
                  <span className="font-semibold text-[#17202B]">
                    Joint {jointNumber}
                  </span>
                  ?
                </p>
              </div>
            </div>

            {/* Buttons */}
            <div
              className="
                flex
                justify-end
                gap-2
                border-t
                border-[#DDE2E6]
                px-4
                py-3
              "
            >
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                disabled={writing}
                className="
                  rounded-md
                  border
                  border-[#D1D8DE]
                  bg-white
                  px-4
                  py-2
                  text-xs
                  font-medium
                  text-[#607080]
                  transition-colors
                  hover:bg-[#F7F8F9]
                  disabled:opacity-60
                "
              >
                No
              </button>

              <button
                type="button"
                onClick={toggleConfigMode}
                disabled={writing}
                className="
                  rounded-md
                  bg-[#FF3347]
                  px-4
                  py-2
                  text-xs
                  font-semibold
                  text-white
                  transition-colors
                  hover:bg-[#D97706]
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                "
              >
                {writing ? "Activating..." : "Yes, Activate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
