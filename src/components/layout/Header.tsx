import { type ReactNode } from "react";

import {
  RobotIcon,
  WarningIcon,
  UserIcon,
  DataBase,
  AxisIcon,
  ActivityIcon, // Imported icon for sensors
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
  currentPage,
  serverClinetName,
  onNavigate,
  onRegisterClient,
  onResetError,
}: HeaderProps) {
  return (
    <header className="mx-4 rounded-lg border border-[#D7DDE2] bg-[#F9FAFA]">
      <div className="flex h-16 items-center px-4">
        {/* LOGO */}
        <div className="flex shrink-0 items-center gap-4">
          <RobotIcon />

          <span className="text-xl font-medium tracking-tight text-[#17202B]">
            Machine Control
          </span>
        </div>

        <div className="mx-8 h-7 w-px bg-gray-400" />

        {/* NAVIGATION */}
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

          {/* SENSORS */}
          <ActionButton
            icon={<ActivityIcon />}
            label="SENSORS"
            active={currentPage === "sensors"}
            onClick={() => onNavigate("sensors")}
          />

          <div className="mx-8 h-7 w-px bg-gray-400" />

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

        <div className="mx-8 h-7 w-px bg-gray-400" />

        {/* CLIENT */}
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
