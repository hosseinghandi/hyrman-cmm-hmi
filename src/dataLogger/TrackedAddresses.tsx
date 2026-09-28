import { useState } from "react";

import type {
  TrackedAddress,
  TrackingStats as TrackingStatsType,
} from "../types/dataLogger";
import { TrashBin } from "../utilits/getIcon";
import TrackingStats from "./TrackingStats";

export interface AddressGroup {
  id: string;
  name: string;
  addressIds: string[];
}

interface TrackedAddressesProps {
  addresses: TrackedAddress[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdd: (
    address: string,
    displayName: string,
    groupIds?: string[],
  ) => Promise<void>;
  onRemove: (address: string) => Promise<void>;
  stats: TrackingStatsType | null;

  groups: AddressGroup[];
  selectedGroupId: string | null;
  onSelectGroup: (groupId: string) => void;
  onCreateGroup: (name: string, addressIds: string[]) => void;
  onUpdateGroup?: (groupId: string, name: string, addressIds: string[]) => void;
  onDeleteGroup: (groupId: string) => void;
}

const TrackedAddresses = ({
  addresses,
  selectedId,
  onSelect,
  onAdd,
  onRemove,
  stats,
  groups,
  selectedGroupId,
  onSelectGroup,
  onCreateGroup,
  onUpdateGroup,
  onDeleteGroup,
}: TrackedAddressesProps) => {
  // Navigation State
  const [viewMode, setViewMode] = useState<"single" | "group">("single");

  // Inputs & Single Item Async State
  const [addressInput, setAddressInput] = useState("");
  const [displayNameInput, setDisplayNameInput] = useState("");
  const [selectedInitialGroupIds, setSelectedInitialGroupIds] = useState<
    string[]
  >([]);
  const [adding, setAdding] = useState(false);
  const [removingAddress, setRemovingAddress] = useState<string | null>(null);
  const [confirmAddress, setConfirmAddress] = useState<string | null>(null);

  // Group Dialog State (Create & Edit)
  const [groupDialogOpen, setGroupDialogOpen] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [groupNameInput, setGroupNameInput] = useState("");
  const [pendingGroupAddressIds, setPendingGroupAddressIds] = useState<
    string[]
  >([]);

  const confirmAddressItem = addresses.find(
    (item) => item.address === confirmAddress,
  );

  // Open Dialog for Creating
  const handleOpenCreateGroupDialog = () => {
    setEditingGroupId(null);
    setGroupNameInput("");
    setPendingGroupAddressIds([]);
    setGroupDialogOpen(true);
  };

  // Open Dialog for Editing
  const handleOpenEditGroupDialog = (
    group: AddressGroup,
    e: React.MouseEvent,
  ) => {
    e.stopPropagation();
    setEditingGroupId(group.id);
    setGroupNameInput(group.name);
    setPendingGroupAddressIds([...group.addressIds]);
    setGroupDialogOpen(true);
  };

  const handleToggleGroupAddress = (id: string) => {
    setPendingGroupAddressIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  const handleToggleAllGroupAddresses = () => {
    setPendingGroupAddressIds((current) => {
      const allSelected =
        addresses.length > 0 &&
        addresses.every((address) => current.includes(address.id));
      return allSelected ? [] : addresses.map((address) => address.id);
    });
  };

  const handleSaveGroup = () => {
    if (!groupNameInput.trim() || pendingGroupAddressIds.length === 0) return;

    if (editingGroupId && onUpdateGroup) {
      onUpdateGroup(
        editingGroupId,
        groupNameInput.trim(),
        pendingGroupAddressIds,
      );
    } else {
      onCreateGroup(groupNameInput.trim(), pendingGroupAddressIds);
    }

    setGroupDialogOpen(false);
    setEditingGroupId(null);
  };

  // Item Addition Handler
  const handleAdd = async () => {
    const address = addressInput.trim();
    const displayName = displayNameInput.trim();

    if (!address || !displayName || adding) return;

    try {
      setAdding(true);
      await onAdd(address, displayName, selectedInitialGroupIds);
      setAddressInput("");
      setDisplayNameInput("");
      setSelectedInitialGroupIds([]);
    } catch (error) {
      console.error("Failed to start tracking:", error);
    } finally {
      setAdding(false);
    }
  };

  // Item Removal Handlers
  const handleRemoveClick = (
    event: React.MouseEvent<HTMLButtonElement>,
    address: string,
  ) => {
    event.stopPropagation();
    if (removingAddress) return;
    setConfirmAddress(address);
  };

  const handleConfirmRemove = async () => {
    if (!confirmAddress || removingAddress) return;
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

  const toggleInitialGroup = (groupId: string) => {
    setSelectedInitialGroupIds((prev) =>
      prev.includes(groupId)
        ? prev.filter((id) => id !== groupId)
        : [...prev, groupId],
    );
  };

  return (
    <aside className="flex h-full min-h-0 w-[435px] shrink-0 flex-col overflow-hidden rounded-lg border border-[#D7DDE2] bg-[#F9FAFA]">
      {/* -------------------------------------------- */}
      {/* HEADER & VIEW MODE SELECTOR                  */}
      {/* -------------------------------------------- */}
      <div className="shrink-0 px-4 pb-3 pt-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[16px] font-semibold text-[#17202B]">
            Tracked Addresses
          </h2>
        </div>

        {/* View Switcher Tabs */}
        <div className="my-3 flex rounded-lg bg-[#EEF1F4] p-1">
          <button
            type="button"
            onClick={() => setViewMode("single")}
            className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-all ${
              viewMode === "single"
                ? "bg-white text-[#17202B] shadow-sm"
                : "text-[#748292] hover:text-[#17202B]"
            }`}
          >
            Single Items ({addresses.length})
          </button>

          <button
            type="button"
            onClick={() => setViewMode("group")}
            className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-all ${
              viewMode === "group"
                ? "bg-white text-[#17202B] shadow-sm"
                : "text-[#748292] hover:text-[#17202B]"
            }`}
          >
            Groups ({groups.length})
          </button>
        </div>

        {/* Create Group Button (Visible in Group Mode) */}
        {viewMode === "group" && (
          <button
            type="button"
            onClick={handleOpenCreateGroupDialog}
            disabled={addresses.length === 0}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg 
            bg-[#14C89B] px-3 text-xs font-medium text-white shadow-sm transition-colors hover:bg-[#10B78D] disabled:opacity-50"
          >
            <span className="text-sm">+</span> Create Group
          </button>
        )}
      </div>

      {/* -------------------------------------------- */}
      {/* SINGLE ITEMS VIEW                            */}
      {/* -------------------------------------------- */}
      {viewMode === "single" && (
        <>
          {/* Add Form */}
          <div className="shrink-0 px-4 pb-4">
            <div className="space-y-2">
              <input
                type="text"
                value={displayNameInput}
                onChange={(e) => setDisplayNameInput(e.target.value)}
                placeholder="Display name..."
                disabled={adding}
                className="h-10 w-full rounded-lg border border-[#D7DDE2] bg-white px-3 text-sm text-[#17202B] outline-none placeholder:text-[#8A99A8] focus:border-[#AEB9C3] disabled:bg-[#F5F7F8]"
              />

              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-gray-400">
                  ⌕
                </span>
                <input
                  type="text"
                  value={addressInput}
                  onChange={(e) => setAddressInput(e.target.value)}
                  placeholder="Enter ADS address..."
                  disabled={adding}
                  className="h-10 w-full rounded-lg border border-[#D7DDE2] bg-white pl-10 pr-3 text-sm text-[#17202B] outline-none placeholder:text-[#8A99A8] focus:border-[#AEB9C3] disabled:bg-[#F5F7F8]"
                />
              </div>

              {/* Group selection pills on creation */}
              {groups.length > 0 && (
                <div className="pt-1">
                  <p className="mb-1 text-[11px] font-medium text-[#748292]">
                    Assign to Groups (Optional):
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {groups.map((group) => {
                      const active = selectedInitialGroupIds.includes(group.id);
                      return (
                        <button
                          key={group.id}
                          type="button"
                          onClick={() => toggleInitialGroup(group.id)}
                          className={`rounded-full px-2.5 py-0.5 text-xs transition-colors ${
                            active
                              ? "bg-[#14C89B] text-white"
                              : "border border-[#D7DDE2] bg-white text-[#526577] hover:bg-[#F0F2F4]"
                          }`}
                        >
                          {group.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => void handleAdd()}
                disabled={
                  !addressInput.trim() || !displayNameInput.trim() || adding
                }
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#14C89B] text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#10B78D] disabled:opacity-50"
              >
                <span className="text-lg leading-none">+</span>
                {adding ? "Adding..." : "Add"}
              </button>
            </div>
          </div>

          {/* Address List */}
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
            <div className="space-y-3">
              {addresses.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[#D7DDE2] bg-white px-4 py-8 text-center">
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
                      className={`cursor-pointer rounded-lg border p-3 transition-all ${
                        selected
                          ? "border-[#A9E8D7] bg-[#F0FBF8] shadow-sm"
                          : "border-[#D7DDE2] bg-white hover:border-gray-300"
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex shrink-0 items-center justify-center pt-1">
                          <button
                            type="button"
                            disabled={removing}
                            onClick={(e) =>
                              handleRemoveClick(e, address.address)
                            }
                            className="text-xs font-medium text-gray-400 transition-colors hover:text-red-700 disabled:opacity-50"
                          >
                            <TrashBin />
                          </button>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex min-w-0 items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[16px] font-semibold text-[#17202B]">
                                {address.displayName || address.address}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-[#748292]">
                                {address.address}
                              </p>
                            </div>
                            <span
                              className={`shrink-0 text-xl leading-4 ${
                                selected
                                  ? "font-bold text-black"
                                  : "font-normal text-[#708090]"
                              }`}
                            >
                              ›
                            </span>
                          </div>
                        </div>
                      </div>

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
      {/* GROUPS VIEW                                  */}
      {/* -------------------------------------------- */}
      {viewMode === "group" && (
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
          <div className="space-y-3 pt-2">
            {groups.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#D7DDE2] bg-white px-4 py-8 text-center">
                <p className="text-sm font-medium text-[#526577]">
                  No groups created
                </p>
                <p className="mt-1 text-xs text-[#8A99A8]">
                  Click "Create Group" above to group multiple addresses.
                </p>
              </div>
            ) : (
              groups.map((group) => {
                const selected = group.id === selectedGroupId;

                return (
                  <div
                    key={group.id}
                    onClick={() => onSelectGroup(group.id)}
                    className={`cursor-pointer rounded-lg border p-3 transition-all ${
                      selected
                        ? "border-[#A9E8D7] bg-[#F0FBF8] shadow-sm"
                        : "border-[#D7DDE2] bg-white hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-[#17202B]">
                          {group.name}
                        </h3>
                        <p className="text-xs text-[#748292]">
                          {group.addressIds.length} addresses grouped
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {onUpdateGroup && (
                          <button
                            type="button"
                            onClick={(e) => handleOpenEditGroupDialog(group, e)}
                            className="text-xs text-[#748292] hover:text-[#17202B]"
                          >
                            Edit
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteGroup(group.id);
                          }}
                          className="text-xs text-gray-400 hover:text-red-600"
                        >
                          <TrashBin />
                        </button>
                        <span
                          className={`text-xl leading-4 ${
                            selected
                              ? "font-bold text-black"
                              : "font-normal text-[#708090]"
                          }`}
                        >
                          ›
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* -------------------------------------------- */}
      {/* CREATE / EDIT GROUP MODAL                    */}
      {/* -------------------------------------------- */}
      {groupDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 px-4">
          <div className="flex max-h-[80vh] w-full max-w-[460px] flex-col rounded-lg border border-[#D7DDE2] bg-white shadow-xl">
            <div className="shrink-0 border-b border-[#D7DDE2] px-5 py-4">
              <h2 className="text-[15px] font-medium text-[#17202B]">
                {editingGroupId ? "Edit Group" : "Create New Group"}
              </h2>
              <input
                type="text"
                value={groupNameInput}
                onChange={(e) => setGroupNameInput(e.target.value)}
                placeholder="Group Name (e.g. Regional Servers)"
                className="mt-3 h-9 w-full rounded-lg border border-[#D7DDE2] px-3 text-sm text-[#17202B] outline-none placeholder:text-[#8A99A8]"
              />
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              <label className="mb-3 flex cursor-pointer items-center gap-3 rounded-lg border border-[#D7DDE2] bg-white px-3 py-3 transition-colors hover:bg-[#F8FAFA]">
                <input
                  type="checkbox"
                  checked={
                    addresses.length > 0 &&
                    addresses.every((addr) =>
                      pendingGroupAddressIds.includes(addr.id),
                    )
                  }
                  onChange={handleToggleAllGroupAddresses}
                  className="h-4 w-4 accent-[#14C89B]"
                />
                <span className="flex-1 text-sm font-semibold text-[#17202B]">
                  Select all
                </span>
                <span className="text-xs text-[#748292]">
                  {pendingGroupAddressIds.length}/{addresses.length}
                </span>
              </label>

              <div className="space-y-2">
                {addresses.map((address) => {
                  const checked = pendingGroupAddressIds.includes(address.id);
                  return (
                    <label
                      key={address.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-3 transition-colors ${
                        checked
                          ? "border-[#A9E8D7] bg-[#F0FBF8]"
                          : "border-[#D7DDE2] bg-white hover:bg-[#F8FAFA]"
                      }`}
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

            <div className="flex shrink-0 items-center justify-between border-t border-[#D7DDE2] px-5 py-4">
              <span className="text-xs text-[#748292]">
                {pendingGroupAddressIds.length} selected
              </span>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setGroupDialogOpen(false)}
                  className="h-9 rounded-lg border border-[#D7DDE2] bg-white px-4 text-sm font-medium text-[#526577] hover:bg-[#F5F7F8]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveGroup}
                  disabled={
                    !groupNameInput.trim() ||
                    pendingGroupAddressIds.length === 0
                  }
                  className="h-9 rounded-lg bg-[#14C89B] px-4 text-sm font-medium text-white hover:bg-[#10B78D] disabled:opacity-50"
                >
                  {editingGroupId ? "Save Changes" : "Save Group"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmAddress && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 px-4">
          <div className="w-full max-w-[420px] rounded-lg border border-[#D7DDE2] bg-white p-5 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFE1E1] text-sm font-bold text-red-500">
                !
              </div>
              <h2 className="text-[15px] font-medium text-[#17202B]">
                Remove Tracking?
              </h2>
            </div>
            <p className="mt-4 text-sm leading-6 text-[#526577]">
              Are you sure you want to remove this tracked address?
            </p>
            <p className="mt-2 break-words text-sm font-semibold text-[#17202B]">
              {confirmAddressItem?.displayName || confirmAddress}
            </p>
            <p className="mt-1 break-all text-xs text-[#748292]">
              {confirmAddress}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAddress(null)}
                disabled={!!removingAddress}
                className="h-9 rounded-lg border border-[#D7DDE2] bg-white px-4 text-sm font-medium text-[#526577] hover:bg-[#F5F7F8] disabled:opacity-50"
              >
                No
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmRemove()}
                disabled={!!removingAddress}
                className="h-9 rounded-lg bg-[#FF3040] px-4 text-sm font-semibold text-white hover:bg-[#E92333] disabled:opacity-50"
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
