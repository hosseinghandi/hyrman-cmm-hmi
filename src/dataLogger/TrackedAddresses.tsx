import { useState } from "react";

import type { TrackedAddress } from "../types/dataLogger";
import type { TrackingStats as TrackingStatsType } from "../types/dataLogger";

import { TrashBin } from "../utilits/getIcon";
import TrackingStats from "./TrackingStats";

interface TrackedAddressesProps {
  addresses: TrackedAddress[];
  selectedId: string | null;

  onSelect: (id: string) => void;
  onAdd: (address: string, displayName: string) => Promise<void>;
  onRemove: (address: string) => Promise<void>;

  stats: TrackingStatsType | null;

  groupAddressIds: string[];
  onGroupPresentationChange: (ids: string[]) => void;
}

const TrackedAddresses = ({
  addresses,
  selectedId,
  onSelect,
  onAdd,
  onRemove,
  stats,
  groupAddressIds,
  onGroupPresentationChange,
}: TrackedAddressesProps) => {
  const [addressInput, setAddressInput] = useState("");
  const [displayNameInput, setDisplayNameInput] = useState("");

  const [groupDialogOpen, setGroupDialogOpen] = useState(false);

  const [pendingGroupIds, setPendingGroupIds] =
    useState<string[]>(groupAddressIds);

  const [adding, setAdding] = useState(false);

  const [removingAddress, setRemovingAddress] = useState<string | null>(null);

  const [confirmAddress, setConfirmAddress] = useState<string | null>(null);

  const groupPresentationActive = groupAddressIds.length > 0;

  const confirmAddressItem = addresses.find(
    (item) => item.address === confirmAddress,
  );

  const handleOpenGroupDialog = () => {
    setPendingGroupIds(groupAddressIds);
    setGroupDialogOpen(true);
  };

  const handleCloseGroupDialog = () => {
    setGroupDialogOpen(false);
  };

  const handleToggleGroupAddress = (id: string) => {
    setPendingGroupIds((current) => {
      if (current.includes(id)) {
        return current.filter((item) => item !== id);
      }

      return [...current, id];
    });
  };

  const handleApplyGroup = () => {
    onGroupPresentationChange(pendingGroupIds);
    setGroupDialogOpen(false);
  };

  const handleToggleAllGroupAddresses = () => {
    setPendingGroupIds((current) => {
      const allSelected =
        addresses.length > 0 &&
        addresses.every((address) => current.includes(address.id));

      if (allSelected) {
        return [];
      }

      return addresses.map((address) => address.id);
    });
  };

  // --------------------------------------------------
  // ADD
  // --------------------------------------------------

  const handleAdd = async () => {
    const address = addressInput.trim();
    const displayName = displayNameInput.trim();

    if (!address || !displayName || adding) {
      return;
    }

    try {
      setAdding(true);

      await onAdd(address, displayName);

      setAddressInput("");
      setDisplayNameInput("");
    } catch (error) {
      console.error("Failed to start tracking:", error);
    } finally {
      setAdding(false);
    }
  };

  // --------------------------------------------------
  // REMOVE
  // --------------------------------------------------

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

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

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
      {/* -------------------------------------------- */}
      {/* HEADER */}
      {/* -------------------------------------------- */}

      <div className="shrink-0 px-4 pb-3 pt-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <h2 className="text-[16px] font-semibold text-[#17202B]">
              Tracked Addresses
            </h2>

            <div className="flex w-fit items-center gap-1">
              <span className="flex min-w-6 items-center justify-center rounded-full bg-[#EEF1F4] px-2 text-xs font-medium text-gray-500">
                Tracking Elements:
              </span>

              <span className="flex min-w-6 items-center justify-center rounded-full bg-[#EEF1F4] px-2 text-xs font-medium text-gray-500">
                {addresses.length}
              </span>
            </div>
          </div>

          {groupPresentationActive ? (
            <button
              type="button"
              onClick={() => onGroupPresentationChange([])}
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
              "
            >
              Close group presentation
            </button>
          ) : (
            <button
              type="button"
              onClick={handleOpenGroupDialog}
              disabled={addresses.length === 0}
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
              Group presentation
            </button>
          )}
        </div>
      </div>

      {/* -------------------------------------------- */}
      {/* GROUP PRESENTATION ACTIVE */}
      {/* -------------------------------------------- */}

      {groupPresentationActive ? (
        <div className="flex min-h-0 flex-1 items-center justify-center px-6 pb-6">
          <div className="text-center">
            <div className="text-sm font-medium text-[#17202B]">
              Group presentation active
            </div>

            <div className="mt-1 text-xs text-[#748292]">
              Individual tracking selection is disabled.
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* -------------------------------------------- */}
          {/* SEARCH / ADD */}
          {/* -------------------------------------------- */}

          <div className="shrink-0 px-4 pb-4">
            <div className="flex gap-2">
              <div className="min-w-0 flex-1 space-y-2">
                {/* DISPLAY NAME */}

                <input
                  type="text"
                  value={displayNameInput}
                  onChange={(event) => setDisplayNameInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      void handleAdd();
                    }
                  }}
                  placeholder="Display name..."
                  disabled={adding}
                  className="
                    h-10
                    w-full
                    rounded-lg
                    border
                    border-[#D7DDE2]
                    bg-white
                    px-3
                    text-sm
                    text-[#17202B]
                    outline-none
                    placeholder:text-[#8A99A8]
                    focus:border-[#AEB9C3]
                    disabled:cursor-not-allowed
                    disabled:bg-[#F5F7F8]
                  "
                />

                {/* ADS ADDRESS */}

                <div className="relative">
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
                    disabled={adding}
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
                      disabled:cursor-not-allowed
                      disabled:bg-[#F5F7F8]
                    "
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void handleAdd()}
                  disabled={
                    !addressInput.trim() || !displayNameInput.trim() || adding
                  }
                  className="
                  flex
                  w-full
                  h-10
                  shrink-0
                  items-center
                  gap-2
                  self-stretch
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
                  flex justify-center
                "
                >
                  <span className="text-lg leading-none">+</span>
                  {adding ? "Adding..." : "Add"}
                </button>
              </div>

              {/* ADD BUTTON */}
            </div>
          </div>

          {/* -------------------------------------------- */}
          {/* ADDRESS LIST */}
          {/* -------------------------------------------- */}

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
              {addresses.length === 0 ? (
                <div
                  className="
                    rounded-lg
                    border
                    border-dashed
                    border-[#D7DDE2]
                    bg-white
                    px-4
                    py-8
                    text-center
                  "
                >
                  <p className="text-sm font-medium text-[#526577]">
                    No tracked addresses
                  </p>

                  <p className="mt-1 text-xs text-[#8A99A8]">
                    Enter a display name and ADS address above to start
                    tracking.
                  </p>
                </div>
              ) : (
                addresses.map((address) => {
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
                      {/* ---------------------------------- */}
                      {/* ADDRESS HEADER */}
                      {/* ---------------------------------- */}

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

                        {/* NAME + ADDRESS */}

                        <div className="min-w-0 flex-1">
                          <div className="flex min-w-0 items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[16px] font-semibold text-[#17202B] ">
                                {address.displayName || address.address}
                              </p>

                              <p className="mt-0.5 truncate text-xs text-[#748292]">
                                {address.address}
                              </p>
                            </div>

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
                        </div>
                      </div>

                      {/* ---------------------------------- */}
                      {/* SELECTED ADDRESS STATS */}
                      {/* ---------------------------------- */}

                      {selected && stats !== null && (
                        <TrackingStats stats={stats} />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}

      {/* -------------------------------------------- */}
      {/* GROUP SELECTION MODAL */}
      {/* -------------------------------------------- */}

      {groupDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 px-4">
          <div
            className="
              flex
              max-h-[80vh]
              w-full
              max-w-[460px]
              flex-col
              rounded-lg
              border
              border-[#D7DDE2]
              bg-white
              shadow-xl
            "
          >
            {/* HEADER */}

            <div className="shrink-0 border-b border-[#D7DDE2] px-5 py-4">
              <h2 className="text-[15px] font-medium text-[#17202B]">
                Group presentation
              </h2>

              <p className="mt-1 text-xs leading-5 text-[#748292]">
                Select the addresses you want to display together in the history
                chart.
              </p>
            </div>

            {/* ADDRESS LIST */}

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              <label
                className={`
                  mb-3
                  flex
                  cursor-pointer
                  items-center
                  gap-3
                  rounded-lg
                  border
                  px-3
                  py-3
                  transition-colors
                  ${
                    addresses.length > 0 &&
                    addresses.every((address) =>
                      pendingGroupIds.includes(address.id),
                    )
                      ? "border-[#A9E8D7] bg-[#F0FBF8]"
                      : "border-[#D7DDE2] bg-white hover:bg-[#F8FAFA]"
                  }
                `}
              >
                <input
                  type="checkbox"
                  checked={
                    addresses.length > 0 &&
                    addresses.every((address) =>
                      pendingGroupIds.includes(address.id),
                    )
                  }
                  onChange={handleToggleAllGroupAddresses}
                  className="h-4 w-4 accent-[#14C89B]"
                />

                <span className="flex-1 text-sm font-semibold text-[#17202B]">
                  Select all
                </span>

                <span className="text-xs text-[#748292]">
                  {pendingGroupIds.length}/{addresses.length}
                </span>
              </label>

              <div className="space-y-2">
                {addresses.map((address) => {
                  const checked = pendingGroupIds.includes(address.id);

                  return (
                    <label
                      key={address.id}
                      className={`
                        flex
                        cursor-pointer
                        items-center
                        gap-3
                        rounded-lg
                        border
                        px-3
                        py-3
                        transition-colors
                        ${
                          checked
                            ? "border-[#A9E8D7] bg-[#F0FBF8]"
                            : "border-[#D7DDE2] bg-white hover:bg-[#F8FAFA]"
                        }
                      `}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleGroupAddress(address.id)}
                        className="h-4 w-4 accent-[#14C89B]"
                      />

                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-[#17202B]">
                          {address.displayName || address.address}
                        </span>

                        <span className="mt-0.5 block truncate text-xs text-[#748292]">
                          {address.address}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* FOOTER */}

            <div className="flex shrink-0 items-center justify-between border-t border-[#D7DDE2] px-5 py-4">
              <span className="text-xs text-[#748292]">
                {pendingGroupIds.length} selected
              </span>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCloseGroupDialog}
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
                    hover:bg-[#F5F7F8]
                  "
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleApplyGroup}
                  className="
                    h-9
                    rounded-lg
                    bg-[#14C89B]
                    px-4
                    text-sm
                    font-medium
                    text-white
                    hover:bg-[#10B78D]
                  "
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------- */}
      {/* REMOVE CONFIRMATION */}
      {/* -------------------------------------------- */}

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

            {/* DISPLAY NAME */}

            <p className="mt-2 break-words text-sm font-semibold text-[#17202B]">
              {confirmAddressItem?.displayName || confirmAddress}
            </p>

            {/* ADS ADDRESS */}

            <p className="mt-1 break-all text-xs text-[#748292]">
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
