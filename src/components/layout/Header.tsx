import { useState, type ReactNode } from "react";

import {
  RobotIcon,
  WarningIcon,
  SettingsIcon,
  AxisIcon,
  UserIcon,
  ConnectionIcon,
} from "../../utilits/getIcon";

import { ClientSelector } from "./ClientSelector";
import { ConnectionChecklist } from "../connection/ConnectionChecklist";
import { DataSelectionSettings } from "../settings/DataSelectionSettings";

import type { ClientFormData } from "../../types/form";

interface HeaderProps {
  clients: ClientFormData[];
  selectedClientId: string;
  connected: boolean;

  onRegisterClient: () => void;
  onResetError: () => void;

  jointIds: number[];
  sensorCount: number;

  isJointVisible: (id: number) => boolean;
  isSensorVisible: (id: number) => boolean;

  setJointVisible: (id: number, visible: boolean) => void;
  setSensorVisible: (id: number, visible: boolean) => void;
}

interface ActionButtonProps {
  icon: ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
}

function ActionButton({
  icon,
  label,
  active = false,
  onClick,
}: ActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        flex h-10 items-center gap-3 rounded-md px-4
        text-sm font-medium transition-colors
        ${
          active
            ? "bg-[#182126] text-white shadow-sm"
            : "text-[#17202B] hover:bg-gray-200"
        }
      `}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

export function Header({
  clients,
  selectedClientId,
  connected,
  onRegisterClient,
  onResetError,
  jointIds,
  sensorCount,
  isJointVisible,
  isSensorVisible,
  setJointVisible,
  setSensorVisible,
}: HeaderProps) {
  const [showConnectionCheck, setShowConnectionCheck] = useState(false);

  const [showDataSelection, setShowDataSelection] = useState(false);

  return (
    <>
      <header className="mx-4  rounded-lg border border-[#D7DDE2] bg-[#F9FAFA]">
        <div className="flex h-16 items-center px-4">
          {/* LEFT SIDE */}
          <div className="flex shrink-0 items-center gap-4">
            <RobotIcon />

            <span className="text-xl font-medium tracking-tight text-[#17202B]">
              Machine Control
            </span>
          </div>

          <div className="mx-8 h-7 w-px bg-[#D3D9DE]" />

          {/* MAIN ACTIONS */}
          <div className="flex items-center gap-2">
            {/* MANUALS -> OPEN AXIS SELECTION */}
            <ActionButton
              icon={<AxisIcon />}
              label="Handel Axis"
              active={showDataSelection}
              onClick={() => setShowDataSelection(true)}
            />

            {/* REGISTER CLIENT */}
            <ActionButton
              icon={<UserIcon />}
              label="REGISTER CLIENT"
              onClick={onRegisterClient}
            />

            {/* RESET ERROR */}
            <ActionButton
              icon={<WarningIcon />}
              label="RESET ERROR"
              onClick={onResetError}
            />
          </div>

          <div className="mx-8 h-7 w-px bg-[#D3D9DE]" />

          {/* RIGHT SIDE */}
          <div className="ml-auto flex items-center gap-3">
            <ClientSelector
              clients={clients}
              selectedClientId={selectedClientId}
              connected={connected}
            />

            {/* CHECK CONNECTION */}
            <ActionButton
              icon={<ConnectionIcon />}
              label="CHECK CONNECTION"
              onClick={() => setShowConnectionCheck(true)}
            />
            {/* <button
              type="button"
              onClick={() => setShowConnectionCheck(true)}
              className="
                flex h-10 items-center gap-3 rounded-md
                bg-[#182126] px-4 text-sm font-medium
                text-white shadow-sm transition-colors
                hover:bg-[#263238]
              "
              aria-label="Check connection"
            >
              <span className="text-xs font-semibold tracking-wide">
                CHECK CONNECTION
              </span>
            </button> */}

            {/* SETTINGS GEAR */}
            <button
              type="button"
              className="
                flex h-10 w-10 items-center justify-center
                rounded-md border border-transparent
                text-[#17202B] transition-colors
                hover:bg-gray-200
              "
              aria-label="Settings"
              title="Settings"
            >
              <SettingsIcon />
            </button>
          </div>
        </div>
      </header>

      {/* CONNECTION CHECK MODAL */}
      {showConnectionCheck && (
        <div
          className="
            fixed inset-0 z-[100] flex items-center
            justify-center bg-black/30 p-4
          "
          onMouseDown={() => setShowConnectionCheck(false)}
        >
          <div onMouseDown={(event) => event.stopPropagation()}>
            <ConnectionChecklist
              onClose={() => setShowConnectionCheck(false)}
            />
          </div>
        </div>
      )}

      {/* AXIS / SENSOR SELECTION MODAL */}
      <DataSelectionSettings
        isOpen={showDataSelection}
        onClose={() => setShowDataSelection(false)}
        jointIds={jointIds}
        sensorCount={sensorCount}
        isJointVisible={isJointVisible}
        isSensorVisible={isSensorVisible}
        setJointVisible={setJointVisible}
        setSensorVisible={setSensorVisible}
      />
    </>
  );
}
