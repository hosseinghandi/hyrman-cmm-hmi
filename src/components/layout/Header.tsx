import { type ReactNode } from "react";

import {
  RobotIcon,
  WarningIcon,
  UserIcon,
  DataBase,
  AxisIcon,
  CpuIcon,
  ValveIcon,
} from "../../utilits/getIcon";

import { ClientSelector } from "./ClientSelector";

import type { ClientFormData } from "../../types/form";

export type AppPage = "axis-control" | "data-logger" | "sensors";

interface HeaderProps {
  clients: ClientFormData[];
  selectedClientId: string;
  connected: boolean;
  serverClinetName: string;

  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;

  onRegisterClient: () => void;
  onResetError: () => void;

  onSetUnits: () => void;
  onPneumatics: () => void;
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
        flex h-9 items-center gap-2 rounded-md px-3
        text-[13px] font-medium transition-colors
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
  currentPage,
  serverClinetName,
  onNavigate,
  onRegisterClient,
  onResetError,
  onSetUnits,
  onPneumatics,
}: HeaderProps) {
  return (
    <header className="mx-4 rounded-lg border border-[#D7DDE2] bg-[#F9FAFA]">
      <div className="flex h-16 items-center px-4">
        <div className="flex shrink-0 items-center gap-4">
          <RobotIcon />

          <span className="text-xl font-medium tracking-tight text-[#17202B]">
            Machine Control
          </span>
        </div>

        <div className="mx-8 h-7 w-px bg-gray-400" />

        <div className="flex items-center gap-2">
          <ActionButton
            icon={<AxisIcon />}
            label="AXIS CONTROL"
            active={currentPage === "axis-control"}
            onClick={() => onNavigate("axis-control")}
          />

          <ActionButton
            icon={<DataBase />}
            label="DATA LOGGER"
            active={currentPage === "data-logger"}
            onClick={() => onNavigate("data-logger")}
          />

          <ActionButton
            icon={<CpuIcon />}
            label="SENSORS"
            active={currentPage === "sensors"}
            onClick={() => onNavigate("sensors")}
          />


          <div className="mx-8 h-7 w-px bg-gray-400" />

          <ActionButton
            icon={<UserIcon />}
            label="REGISTER CLIENT"
            onClick={onRegisterClient}
          />

          <ActionButton
            icon={<WarningIcon />}
            label="RESET ERROR"
            onClick={onResetError}
          />

          <ActionButton
            icon={<AxisIcon />}
            label="SET UNITS"
            onClick={onSetUnits}
          />

          <ActionButton
            icon={<ValveIcon />}
            label="PNEUMATICS"
            onClick={onPneumatics}
          />
        </div>

        <div className="mx-8 h-7 w-px bg-gray-400" />

        <div className="ml-auto flex items-center gap-3">
          <ClientSelector
            clients={clients}
            serverClinetName={serverClinetName}
            selectedClientId={selectedClientId}
            connected={connected}
          />
        </div>
      </div>
    </header>
  );
}
