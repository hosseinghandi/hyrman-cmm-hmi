import { useState } from "react";

import type { TrackedAddress } from "../types/dataLogger";
import { TrashBin } from "../utilits/getIcon";

interface TrackedAddressesProps {
  addresses: TrackedAddress[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdd: (address: string) => Promise<void>;
  onRemove: (address: string) => Promise<void>;
}

const TrackedAddresses = ({
  addresses,
  selectedId,
  onSelect,
  onAdd,
  onRemove,
}: TrackedAddressesProps) => {
  const [addressInput, setAddressInput] = useState("");
  const [adding, setAdding] = useState(false);
  const [removingAddress, setRemovingAddress] = useState<string | null>(null);
  const [confirmAddress, setConfirmAddress] = useState<string | null>(null);

  const handleAdd = async () => {
    const address = addressInput.trim();

    if (!address || adding) {
      return;
    }

    try {
      setAdding(true);

      await onAdd(address);

      setAddressInput("");
    } catch (error) {
      console.error("Failed to start tracking:", error);
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveClick = (
    event: React.MouseEvent<HTMLButtonElement>,
    address: string,
  ) => {
    event.stopPropagation();

    if (removingAddress) {
      return;
    }

    setConfirmAddress(address);
  };

  const handleConfirmRemove = async () => {
    if (!confirmAddress || removingAddress) {
      return;
    }

    const address = confirmAddress;

    try {
      setRemovingAddress(address);

      await onRemove(address);

      setConfirmAddress(null);
    } catch (error) {
      console.error("Failed to remove tracking:", error);
    } finally {
      setRemovingAddress(null);
    }
  };

  const handleCancelRemove = () => {
    if (removingAddress) {
      return;
    }

    setConfirmAddress(null);
  };

  return (
    <aside
      className="
        flex
        h-full
        min-h-0
        w-[435px]
        shrink-0
        flex-col
        overflow-hidden
        rounded-lg
        border
        border-[#D7DDE2]
        bg-[#F9FAFA]
      "
    >
      {/* HEADER */}
      <div className="shrink-0 px-4 pb-3 pt-5">
        <div className="flex flex-col gap-1">
          <h2 className="text-[16px] font-semibold text-[#17202B]">
            Tracked Addresses
          </h2>

          <div className="flex w-fit items-center gap-1">
            <span className="flex min-w-6 items-center justify-center rounded-full bg-[#EEF1F4] text-xs font-medium text-gray-500">
              Tracking Elements:
            </span>

            <span className="flex min-w-6 items-center justify-center rounded-full bg-[#EEF1F4] px-2 text-xs font-medium text-gray-500">
              {addresses.length}
            </span>
          </div>
        </div>
      </div>

      {/* SEARCH / ADD */}
      <div className="flex shrink-0 gap-2 px-4 pb-3">
        <div className="relative min-w-0 flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-gray-400">
            ⌕
          </span>

          <input
            type="text"
            value={addressInput}
            onChange={(event) => setAddressInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                void handleAdd();
              }
            }}
            placeholder="Enter ADS address..."
            className="
              h-10
              w-full
              rounded-lg
              border
              border-[#D7DDE2]
              bg-white
              pl-10
              pr-3
              text-sm
              text-[#17202B]
              outline-none
              placeholder:text-[#8A99A8]
              focus:border-[#AEB9C3]
            "
          />
        </div>

        <button
          type="button"
          onClick={() => void handleAdd()}
          disabled={!addressInput.trim() || adding}
          className="
            flex
            h-10
            shrink-0
            items-center
            gap-2
            rounded-lg
            bg-[#14C89B]
            px-4
            text-sm
            font-medium
            text-white
            shadow-sm
            transition-colors
            hover:bg-[#10B78D]
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          <span className="text-lg leading-none">+</span>

          {adding ? "Adding..." : "Add"}
        </button>
      </div>

      {/* ADDRESS LIST */}
      <div
        className="
          min-h-0
          flex-1
          overflow-y-auto
          overflow-x-hidden
          px-4
          pb-4
        "
      >
        <div className="space-y-3">
          {addresses.map((address) => {
            const selected = address.id === selectedId;
            const removing = removingAddress === address.address;

            return (
              <div
                key={address.id}
                onClick={() => onSelect(address.id)}
                className={`
                  cursor-pointer
                  rounded-lg
                  border
                  p-3
                  transition-all
                  ${
                    selected
                      ? "border-[#A9E8D7] bg-[#F0FBF8] shadow-sm"
                      : "border-[#D7DDE2] bg-white hover:border-gray-300"
                  }
                `}
              >
                {/* ADDRESS */}
                <div className="flex min-w-0 items-start gap-3">
                  {/* DELETE */}
                  <div className="flex shrink-0 items-center justify-center pt-1">
                    <button
                      type="button"
                      disabled={removing}
                      onClick={(event) =>
                        handleRemoveClick(event, address.address)
                      }
                      className="
                        text-xs
                        font-medium
                        text-gray-400
                        transition-colors
                        hover:cursor-pointer
                        hover:text-red-700
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                      "
                    >
                      <TrashBin />
                    </button>
                  </div>

                  {/* ADDRESS CONTENT */}
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-start justify-between gap-2">
                      <p className="min-w-0 truncate text-sm font-semibold text-[#17202B]">
                        {address.address}
                      </p>

                      <span
                        className={`
                          shrink-0
                          text-xl
                          leading-4
                          ${
                            selected
                              ? "font-bold text-black"
                              : "font-normal text-[#708090]"
                          }
                        `}
                      >
                        ›
                      </span>
                    </div>

                    {/* TRACKING STATUS */}
                    <div className="mt-1 flex items-center gap-2">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          address.enabled ? "bg-[#45C9A8]" : "bg-gray-400"
                        }`}
                      />

                      <span className="text-xs text-[#668071]">
                        {address.enabled ? "Tracking" : "Disabled"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* REMOVE CONFIRMATION */}
      {confirmAddress && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 px-4">
          <div
            className="
              w-full
              max-w-[420px]
              rounded-lg
              border
              border-[#D7DDE2]
              bg-white
              p-5
              shadow-xl
            "
          >
            {/* HEADER */}
            <div className="flex items-center gap-3">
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
                  text-sm
                  font-bold
                  text-red-500
                "
              >
                !
              </div>

              <h2 className="text-[15px] font-medium text-[#17202B]">
                Remove Tracking?
              </h2>
            </div>

            {/* MESSAGE */}
            <p className="mt-4 text-sm leading-6 text-[#526577]">
              Are you sure you want to remove this tracked address?
            </p>

            {/* ADDRESS */}
            <p className="mt-2 break-all text-sm font-semibold text-[#17202B]">
              {confirmAddress}
            </p>

            {/* BUTTONS */}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={handleCancelRemove}
                disabled={!!removingAddress}
                className="
                  h-9
                  rounded-lg
                  border
                  border-[#D7DDE2]
                  bg-white
                  px-4
                  text-sm
                  font-medium
                  text-[#526577]
                  transition-colors
                  hover:bg-[#F5F7F8]
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                No
              </button>

              <button
                type="button"
                onClick={() => void handleConfirmRemove()}
                disabled={!!removingAddress}
                className="
                  h-9
                  rounded-lg
                  bg-[#FF3040]
                  px-4
                  text-sm
                  font-semibold
                  text-white
                  transition-colors
                  hover:bg-[#E92333]
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                {removingAddress ? "Removing..." : "Yes, Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

export default TrackedAddresses;
