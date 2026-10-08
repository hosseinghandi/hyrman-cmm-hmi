import { useEffect, useRef, useState } from "react";

import type { ActualJoint } from "../../types/ActualUnits";
import type { JointUnitConfig, JointUnitsConfig } from "../../types/jointUnit";

interface SetUnitsDialogProps {
  isOpen: boolean;
  actualJoints: ActualJoint[];
  jointUnits: JointUnitsConfig;
  onClose: () => void;
  onApply: (units: JointUnitsConfig) => void;
}

const DEFAULT_ROTARY: JointUnitConfig = {
  type: "rotary",
  unit: "deg",
};

const DEFAULT_LINEAR: JointUnitConfig = {
  type: "linear",
  unit: "mm",
};

export function SetUnitsDialog({
  isOpen,
  actualJoints,
  jointUnits,
  onClose,
  onApply,
}: SetUnitsDialogProps) {
  const [draftUnits, setDraftUnits] = useState<JointUnitsConfig>({});
  const wasOpen = useRef(false);

  useEffect(() => {
    if (isOpen && !wasOpen.current) {
      const defaultUnit =
        actualJoints.length === 6 ? DEFAULT_ROTARY : DEFAULT_LINEAR;

      const initialUnits: JointUnitsConfig = {};

      actualJoints.forEach(({ index }) => {
        initialUnits[index] = jointUnits[index] ?? defaultUnit;
      });

      setDraftUnits(initialUnits);
    }

    wasOpen.current = isOpen;
  }, [isOpen, actualJoints, jointUnits]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const updateJointUnit = (jointIndex: number, config: JointUnitConfig) => {
    setDraftUnits((previous) => ({
      ...previous,
      [jointIndex]: config,
    }));
  };

  const handleApply = () => {
    onApply(draftUnits);
  };

  if (!isOpen) return null;

  const hasMoreThanSix = actualJoints.length > 6;
  const leftColumnJoints = actualJoints.slice(0, 6);
  const rightColumnJoints = actualJoints.slice(6, 12);

  const renderJointRow = ({ index }: ActualJoint) => {
    const defaultUnit =
      actualJoints.length === 6 ? DEFAULT_ROTARY : DEFAULT_LINEAR;

    const config = draftUnits[index] ?? defaultUnit;
    const isLinear = config.type === "linear";

    return (
      <div
        key={index}
        className="grid grid-cols-12 gap-2 items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 transition hover:border-[#CBD5E1]"
      >
        {/* Joint Label & Badge */}
        <div className="col-span-3 flex items-center gap-1.5 min-w-0">
          <span className="text-xs font-bold text-[#17202B] truncate">
            J{index + 1}
          </span>
          <span
            className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-semibold tracking-wide uppercase ${
              isLinear
                ? "bg-blue-50 text-blue-700 border border-blue-200"
                : "bg-emerald-50 text-emerald-700 border border-emerald-200"
            }`}
          >
            {config.type}
          </span>
        </div>

        {/* Axis Type Selector */}
        <div className="col-span-4">
          <select
            value={config.type}
            onChange={(event) => {
              const type = event.target.value as "linear" | "rotary";

              if (type === "linear") {
                updateJointUnit(index, {
                  type: "linear",
                  unit: "mm",
                });
              } else {
                updateJointUnit(index, {
                  type: "rotary",
                  unit: "deg",
                });
              }
            }}
            className="w-full rounded-md border border-[#D1D8DE] bg-white px-2 py-1 text-xs font-medium text-[#17202B] outline-none transition focus:border-[#16C69A] focus:ring-1 focus:ring-[#16C69A]"
          >
            <option value="linear">Linear</option>
            <option value="rotary">Rotary</option>
          </select>
        </div>

        {/* Unit Selector */}
        <div className="col-span-5">
          <select
            value={config.unit}
            onChange={(event) => {
              const value = event.target.value;

              if (config.type === "linear") {
                updateJointUnit(index, {
                  type: "linear",
                  unit: value === "m" ? "m" : "mm",
                });
              } else {
                updateJointUnit(index, {
                  type: "rotary",
                  unit: value === "rad" ? "rad" : "deg",
                });
              }
            }}
            className="w-full rounded-md border border-[#D1D8DE] bg-white px-2 py-1 text-xs font-medium text-[#17202B] outline-none transition focus:border-[#16C69A] focus:ring-1 focus:ring-[#16C69A]"
          >
            {config.type === "linear" ? (
              <>
                <option value="mm">mm</option>
                <option value="m">m</option>
              </>
            ) : (
              <>
                <option value="deg">Degree (°)</option>
                <option value="rad">Radian (rad)</option>
              </>
            )}
          </select>
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/25 px-4 py-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={`flex w-full flex-col overflow-hidden rounded-xl bg-white shadow-2xl transition-all ${
          hasMoreThanSix ? "max-w-5xl" : "max-w-2xl"
        }`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-[#DDE2E6] px-5 py-3.5 bg-[#F8FAFC]">
          <div>
            <h2 className="text-sm font-bold tracking-wide uppercase text-[#17202B]">
              Set Joint Units
            </h2>
            <p className="mt-0.5 text-xs text-[#687584]">
              Select the unit and motion type for each individual joint axis.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-md text-lg text-[#718091] transition hover:bg-[#E2E8F0] hover:text-[#17202B]"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* BODY */}
        <div className="p-4 sm:p-5">
          {actualJoints.length === 0 ? (
            <div className="flex min-h-28 items-center justify-center rounded-lg border border-dashed border-[#D1D8DE] bg-[#F8FAFC]">
              <span className="text-xs font-medium text-[#718091]">
                Waiting for joint telemetry...
              </span>
            </div>
          ) : hasMoreThanSix ? (
            /* 2-Column Split Layout for > 6 Joints */
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-2">
              {/* Left Column (Joints 1 to 6) */}
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-12 gap-2 px-3 py-1 text-[10px] font-semibold tracking-wider text-[#687584] uppercase border-b border-[#E2E8F0]">
                  <span className="col-span-3">Joint</span>
                  <span className="col-span-4">Type</span>
                  <span className="col-span-5">Unit</span>
                </div>
                {leftColumnJoints.map(renderJointRow)}
              </div>

              {/* Right Column (Joints 7 to 12) */}
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-12 gap-2 px-3 py-1 text-[10px] font-semibold tracking-wider text-[#687584] uppercase border-b border-[#E2E8F0]">
                  <span className="col-span-3">Joint</span>
                  <span className="col-span-4">Type</span>
                  <span className="col-span-5">Unit</span>
                </div>
                {rightColumnJoints.map(renderJointRow)}
              </div>
            </div>
          ) : (
            /* Single Column Layout for ≤ 6 Joints */
            <div className="flex flex-col gap-2">
              <div className="grid grid-cols-12 gap-2 px-3 py-1 text-[10px] font-semibold tracking-wider text-[#687584] uppercase border-b border-[#E2E8F0]">
                <span className="col-span-3">Joint</span>
                <span className="col-span-4">Type</span>
                <span className="col-span-5">Unit</span>
              </div>
              {actualJoints.map(renderJointRow)}
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="flex justify-end gap-2 border-t border-[#DDE2E6] px-5 py-3 bg-[#F8FAFC]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[#D1D8DE] bg-white px-4 py-1.5 text-xs font-medium text-[#607080] transition hover:bg-[#F7F8F9]"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleApply}
            disabled={actualJoints.length === 0}
            className="rounded-md bg-[#17202B] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#2C3B4D] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Apply Configuration
          </button>
        </div>
      </div>
    </div>
  );
}
