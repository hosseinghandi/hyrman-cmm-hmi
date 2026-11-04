interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel,
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/25 px-4"
      onMouseDown={(event) => {
        event.stopPropagation();
        onCancel();
      }}
    >
      <div
        className="w-full max-w-[420px] overflow-hidden rounded-lg bg-white shadow-xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="px-4 pt-5 pb-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                danger ? "bg-[#FFE1E1]" : "bg-[#E1EEFF]"
              }`}
            >
              <span
                className={`text-sm font-semibold ${
                  danger ? "text-[#FF3347]" : "text-[#2563EB]"
                }`}
              >
                !
              </span>
            </div>
            <h2 className="text-sm font-semibold text-[#17202B]">{title}</h2>
          </div>
          <p className="mt-4 text-sm text-[#687584]">{message}</p>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#DDE2E6] px-4 py-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-[#D1D8DE] bg-white px-4 py-2 text-xs font-medium text-[#607080] transition-colors hover:bg-[#F7F8F9]"
          >
            No
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-md px-4 py-2 text-xs font-semibold text-white transition-colors ${
              danger
                ? "bg-[#FF3347] hover:bg-[#E92B3E]"
                : "bg-[#182126] hover:bg-[#2a363c]"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
