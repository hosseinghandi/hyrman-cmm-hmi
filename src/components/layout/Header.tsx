import { useState, type ReactNode } from "react";
import {
  RobotIcon,
  WarningIcon,
  SettingsIcon,
  ManualIcon,
  UserIcon,
} from "../../utilits/getIcon";
import { ClientSelector } from "./ClientSelector";
import { ConnectionChecklist } from "../connection/ConnectionChecklist";

import type { ClientFormData } from "../../types/form";

interface HeaderProps {
  clients: ClientFormData[];
  selectedClientId: string;
  connected: boolean;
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
  const [showConnectionCheck, setShowConnectionCheck] = useState(false);

  return (
    <>
      <header className="mx-4 mt-2 rounded-lg border border-[#D7DDE2] bg-[#F9FAFA]">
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

            {/* =================================================
                CHECK CONNECTION
            ================================================= */}

            <button
              type="button"
              onClick={() => setShowConnectionCheck(true)}
              className="
                flex
                h-10
                items-center
                gap-3
                rounded-md
                bg-[#182126]
                px-4
                text-sm
                font-medium
                text-white
                shadow-sm
                transition-colors
                hover:bg-[#263238]
              "
              aria-label="Check connection"
            >
              {/* <span
                className={`
                  h-2.5
                  w-2.5
                  rounded-full
                  ${connected ? "bg-green-500" : "bg-red-500"}
                `}
              /> */}

              <span className="text-xs font-semibold tracking-wide">
                CHECK CONNECTION
              </span>
            </button>

            {/* =================================================
                SETTINGS
            ================================================= */}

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

      {/* =========================================================
          CONNECTION CHECK MODAL
      ========================================================= */}

      {showConnectionCheck && (
        <div
          className="
            fixed
            inset-0
            z-[100]
            flex
            items-center
            justify-center
            bg-black/30
            p-4
          "
        >
          <ConnectionChecklist onClose={() => setShowConnectionCheck(false)} />
        </div>
      )}
    </>
  );
}
