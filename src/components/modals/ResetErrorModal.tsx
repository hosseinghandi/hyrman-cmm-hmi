import { useState } from "react";
import { useWritePLC } from "../../hooks/useWritePLC";

interface ResetErrorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ResetErrorModal({ isOpen, onClose }: ResetErrorModalProps) {
  const { writePLC, PlcWriteError } = useWritePLC();
  const [IsClicked, setClicked] = useState(false);

  if (!isOpen) {
    return null;
  }

  const handleReset = async () => {
    setClicked(true);
    const success = await writePLC("gAuxiliary.gClearErrors", 1);

    if (!success) {
      console.log("not succed");
      return;
    }
    setTimeout(async () => {
      await writePLC("gAuxiliary.gClearErrors", false);
    }, 1000);

    onClose();
    setClicked(false);
  };

  return (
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
      onMouseDown={onClose}
    >
      <div
        className="
          w-full
          max-w-[420px]
          overflow-hidden
          rounded-lg
          border
          border-[#CDD5DB]
          bg-white
          shadow-xl
        "
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#DDE2E6] px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M12 3l9 17H3L12 3z" />
                <path d="M12 9v5" />
                <circle cx="12" cy="17" r=".7" fill="currentColor" />
              </svg>
            </div>

            <h2 className="text-sm font-semibold text-[#17202B]">
              Reset Machine Error
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded text-gray-600 hover:bg-gray-100"
          >
            ×
          </button>
        </div>

        <div className="px-4 py-5">
          <p className="text-sm text-[#17202B]">
            Are you sure you want to reset the current machine error?
          </p>

          <p className="mt-2 text-xs leading-5 text-gray-500">
            Make sure the machine is in a safe state before resetting the error.
          </p>

          {PlcWriteError && (
            <p className="mt-3 text-xs text-red-600">{PlcWriteError}</p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-[#DDE2E6] bg-[#FAFAFA] px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="
              rounded-md
              border
              border-[#D1D8DE]
              bg-white
              px-4
              py-2
              text-xs
              font-medium
              text-[#17202B]
              hover:bg-gray-50
            "
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => {
              !IsClicked && handleReset();
            }}
            className="
              rounded-md
              bg-[#182126]
              px-4
              py-2
              text-xs
              font-medium
              text-white
              hover:bg-[#263137]
            "
          >
            Reset Error
          </button>
        </div>
      </div>
    </div>
  );
}
