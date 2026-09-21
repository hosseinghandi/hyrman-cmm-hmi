import type { TrackedAddress } from "../types/dataLogger";

interface TrackedAddressesProps {
  addresses: TrackedAddress[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const TrackedAddresses = ({
  addresses,
  selectedId,
  onSelect,
}: TrackedAddressesProps) => {
  return (
    <aside className="flex w-[435px] shrink-0 flex-col rounded-lg border border-[#D7DDE2] bg-[#F9FAFA]">
      {/* HEADER */}
      <div className="flex items-center justify-between px-4 pb-3 pt-5">
        <div className="flex items-center gap-2">
          <h2 className="text-[16px] font-semibold text-[#17202B]">
            Tracked Addresses
          </h2>

          <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#EEF1F4] px-2 text-xs font-medium text-gray-500">
            {addresses.length}
          </span>
        </div>

        <button
          type="button"
          className="text-gray-500 transition-colors hover:text-[#17202B]"
        >
          ⚙
        </button>
      </div>

      {/* SEARCH / ADD */}
      <div className="flex gap-2 px-4 pb-3">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-gray-400">
            ⌕
          </span>

          <input
            type="text"
            placeholder="Enter ADS address..."
            className="
              h-10 w-full rounded-lg
              border border-[#D7DDE2]
              bg-white
              pl-10 pr-3
              text-sm text-[#17202B]
              outline-none
              placeholder:text-[#8A99A8]
              focus:border-[#AEB9C3]
            "
          />
        </div>

        <button
          type="button"
          className="
            flex h-10 items-center gap-2 rounded-lg
            bg-[#14C89B] px-4
            text-sm font-medium text-white
            shadow-sm
            transition-colors
            hover:bg-[#10B78D]
          "
        >
          <span className="text-lg leading-none">+</span>
          Add
        </button>
      </div>

      {/* ADDRESS LIST */}
      <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-4">
        {addresses.map((address) => {
          const selected = address.id === selectedId;

          return (
            <button
              key={address.id}
              type="button"
              onClick={() => onSelect(address.id)}
              className={`
                w-full rounded-lg border p-3 text-left
                transition-all
                ${
                  selected
                    ? "border-[#A9E8D7] bg-[#F0FBF8] shadow-sm"
                    : "border-[#D7DDE2] bg-white hover:border-gray-300"
                }
              `}
            >
              {/* ADDRESS */}
              <div className="flex items-start gap-3">
                <div
                  className="
                    flex h-9 w-9 shrink-0 items-center justify-center
                    rounded-full bg-[#EEF2F5]
                    text-[#344454]
                  "
                >
                  ◇
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-[#17202B]">
                      {address.address}
                    </p>

                    <span className="shrink-0 text-xl leading-4 text-[#708090]">
                      ›
                    </span>
                  </div>

                  {/* TRACKING */}
                  <div className="mt-1 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#45C9A8]" />

                    <span className="text-xs text-[#668071]">
                      {address.enabled ? "Tracking" : "Disabled"}
                    </span>
                  </div>
                </div>
              </div>

              {/* CARD STATS */}
              <div className="mt-5 grid grid-cols-3 pl-12">
                <div>
                  <p className="text-[11px] text-[#748292]">Samples</p>

                  <p className="mt-1 text-sm font-medium text-[#17202B]">
                    {address.samples.toLocaleString()}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] text-[#748292]">Database Size</p>

                  <p className="mt-1 text-sm font-medium text-[#17202B]">
                    {address.databaseSize.toFixed(2)} MB
                  </p>
                </div>

                <div>
                  <p className="text-[11px] text-[#748292]">Last Update</p>

                  <p className="mt-1 text-sm font-medium text-[#17202B]">
                    {address.lastUpdate}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
};

export default TrackedAddresses;
