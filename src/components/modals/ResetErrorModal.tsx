import { useState } from "react";
import { useWritePLC } from "../../hooks/useWritePLC";

interface ResetErrorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ResetErrorModal({ isOpen, onClose }: ResetErrorModalProps) {
  const { writePLC, PlcWriteError } = useWritePLC();
  const [isClicked, setClicked] = useState(false);

  if (!isOpen) {
    return null;
  }

  const handleReset = async () => {
    if (isClicked) return;

    setClicked(true);

    try {
      const success = await writePLC("gAuxiliary.gClearErrors", 1);

      if (!success) {
        return;
      }

      setTimeout(async () => {
        await writePLC("gAuxiliary.gClearErrors", false);
      }, 1000);

      onClose();
    } finally {
      setClicked(false);
    }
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
          bg-white
          shadow-xl
        "
        onMouseDown={(event) => event.stopPropagation()}
      >
        {/* Content */}
        <div className="px-4 pt-5 pb-4">
          <div className="flex items-center gap-3">
            {/* Warning icon */}
            <div
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-full
                bg-[#FFE1E1]
              "
            >
              <span className="text-sm font-semibold text-[#FF3347]">!</span>
            </div>

            {/* Title */}
            <h2 className="text-sm font-semibold text-[#17202B]">
              Reset Machine Error?
            </h2>
          </div>

          <div className="mt-4">
            <p className="text-sm text-[#687584]">
              Are you sure you want to reset the current machine error?
            </p>

            <p className="mt-2 text-xs leading-5 text-[#687584]">
              Make sure the machine is in a safe state before resetting the
              error.
            </p>

            {PlcWriteError && (
              <p className="mt-3 text-xs text-red-600">{PlcWriteError}</p>
            )}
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
              text-[#607080]
              transition-colors
              hover:bg-[#F7F8F9]
            "
          >
            No
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={isClicked}
            className="
              rounded-md
              bg-[#FF3347]
              px-4
              py-2
              text-xs
              font-semibold
              text-white
              transition-colors
              hover:bg-[#E92B3E]
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            {isClicked ? "Resetting..." : "Yes, Reset"}
          </button>
        </div>
      </div>
    </div>
  );
}
