import type { ReactNode } from "react";

import { ClientSelector } from "./ClientSelector";
import type { ClientFormData } from "../modals/RegisterClientModal";

interface HeaderProps {
  clients: ClientFormData[];
  selectedClientId: string;
  connected: boolean;
  onRegisterClient: () => void;
  onResetError: () => void;
}

function RobotIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-8 w-8"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
    >
      <path d="M5 19h4l2-6 3 2 5-7" />
      <path d="M8 19H4" />
      <path d="M7 7l3-2 3 3-3 3-3-2z" />
      <circle cx="18" cy="7" r="2" />
      <circle cx="6" cy="18" r="1" />
    </svg>
  );
}

function ManualIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M5 19h5l2-7 3 2 5-7" />
      <circle cx="17" cy="7" r="2" />
      <path d="M7 19h-3" />
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M12 3l9 17H3L12 3z" />
      <path d="M12 9v5" />
      <circle cx="12" cy="17" r=".7" fill="currentColor" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="12" cy="7" r="3.5" />
      <path d="M5 21c.5-4 2.8-6 7-6s6.5 2 7 6" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.5-2.3 1a8 8 0 0 0-1.7-1L14.5 3h-5L9 6a8 8 0 0 0-1.7 1L5 6 3 9.5 5 11a7 7 0 0 0 0 2l-2 1.5L5 18l2.3-1a8 8 0 0 0 1.7 1l.5 3h5l.5-3a8 8 0 0 0 1.7-1l2.3 1 2-3.5-2-1.5c.1-.3.1-.7.1-1z" />
    </svg>
  );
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
        flex
        h-10
        items-center
        gap-3
        rounded-md
        px-4
        text-sm
        font-medium
        transition-colors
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
}: HeaderProps) {
  return (
    <header className=" mx-4 mt-2 rounded-lg border border-[#D7DDE2] bg-[#F9FAFA]">
      <div className="flex h-16 items-center px-4">
        {/* =====================================================
            BRAND
        ===================================================== */}
        <div className="flex shrink-0 items-center gap-4">
          <RobotIcon />

          <span className="text-xl font-medium tracking-tight text-[#17202B]">
            Machine Control
          </span>
        </div>

        {/* Divider */}
        <div className="mx-8 h-7 w-px bg-[#D3D9DE]" />

        {/* =====================================================
            NAVIGATION
        ===================================================== */}
        <div className="flex items-center gap-2">
          <ActionButton icon={<ManualIcon />} label="MANUALS" active />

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
        </div>

        {/* Divider */}
        <div className="mx-8 h-7 w-px bg-[#D3D9DE]" />

        {/* =====================================================
            RIGHT SIDE
        ===================================================== */}
        <div className="ml-auto flex items-center gap-3">
          <ClientSelector
            clients={clients}
            selectedClientId={selectedClientId}
            connected={connected}
          />

          {/* Settings */}
          <button
            type="button"
            className="
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-md
              border
              border-transparent
              text-[#17202B]
              transition-colors
              hover:bg-gray-200
            "
            aria-label="Settings"
          >
            <SettingsIcon />
          </button>
        </div>
      </div>
    </header>
  );
}
