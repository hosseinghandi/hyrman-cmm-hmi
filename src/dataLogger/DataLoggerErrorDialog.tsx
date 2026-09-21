interface DataLoggerErrorDialogProps {
  error: string;
  onOk: () => void;
}

const DataLoggerErrorDialog = ({ error, onOk }: DataLoggerErrorDialogProps) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="w-[420px] rounded-lg border border-[#D7DDE2] bg-white p-5 shadow-xl">
        {/* HEADER */}
        <div className="flex items-center gap-3">
          <div
            className="
              flex h-9 w-9 shrink-0
              items-center justify-center
              rounded-full
              bg-red-100
              text-sm font-bold
              text-red-600
            "
          >
            !
          </div>

          <h2 className="text-[15px] font-semibold text-[#17202B]">
            Data Logger Error
          </h2>
        </div>

        {/* MESSAGE */}
        <p className="mt-4 break-words text-sm leading-6 text-[#526577]">
          {error}
        </p>

        {/* OK */}
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onOk}
            className="
              h-9
              rounded-lg
              bg-[#14C89B]
              px-5
              text-sm
              font-medium
              text-white
              transition-colors
              hover:bg-[#10B78D]
            "
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

export default DataLoggerErrorDialog;
