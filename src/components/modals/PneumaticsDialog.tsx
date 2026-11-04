import { useCallback, useEffect, useId, useRef, useState } from "react";

import { usePneumaticValves } from "../../hooks/usePneumaticValves";
import { ConfirmDialog } from "./ConfirmDialog";
import type { PneumaticAction, PneumaticValve } from "../../types/pneumatic";

const HEARTBEAT_MS = 500;
const POLL_MS = 1000;
const SPIN_TIMEOUT_MS = 30000;

type ReadMap = Record<string, { value?: unknown; error?: string }>;

function sendMomentary(path: string, active: boolean, keepalive = false) {
  return fetch("/api/write-momentary", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path, active }),
    keepalive,
  }).catch(() => undefined);
}

// Only one HOLD can be active: pressing one supersedes all the others.
const pressListeners = new Set<(id: string) => void>();

function announcePress(id: string) {
  pressListeners.forEach((listener) => listener(id));
}

/*
 * Momentary button: TRUE only while physically held.
 * FALSE is sent on release, leave, cancel, blur, hidden tab, unmount and
 * page unload. The backend also forces FALSE if heartbeats stop.
 */
function MomentaryButton({
  label,
  writeAddress,
  waiting,
  onPress,
  onSuperseded,
}: {
  label: string;
  writeAddress: string;
  waiting: boolean;
  onPress: () => void;
  onSuperseded: () => void;
}) {
  const buttonId = useId();
  const supersededRef = useRef(onSuperseded);
  useEffect(() => {
    supersededRef.current = onSuperseded;
  });

  const [held, setHeld] = useState(false);
  // Visual only: keeps the pressed look for a minimum time on quick taps.
  const [flash, setFlash] = useState(false);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heldRef = useRef(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const release = useCallback(
    (keepalive = false) => {
      if (timer.current) {
        clearInterval(timer.current);
        timer.current = null;
      }
      if (heldRef.current) {
        heldRef.current = false;
        setHeld(false);
        void sendMomentary(writeAddress, false, keepalive);
      }
    },
    [writeAddress],
  );

  const press = () => {
    if (heldRef.current || !writeAddress) return;
    heldRef.current = true;
    setHeld(true);
    setFlash(true);
    announcePress(buttonId);
    onPress();
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(false), 400);
    void sendMomentary(writeAddress, true);
    timer.current = setInterval(
      () => void sendMomentary(writeAddress, true),
      HEARTBEAT_MS,
    );
  };

  useEffect(() => {
    return () => {
      if (flashTimer.current) clearTimeout(flashTimer.current);
    };
  }, []);
  useEffect(() => {
    const listener = (id: string) => {
      if (id === buttonId) return;
      release();
      supersededRef.current();
    };
    pressListeners.add(listener);
    return () => {
      pressListeners.delete(listener);
    };
  }, [buttonId, release]);

  useEffect(() => {
    const onHide = () => release(true);
    const onVisibility = () => {
      if (document.hidden) release(true);
    };
    window.addEventListener("blur", onHide);
    window.addEventListener("pagehide", onHide);
    window.addEventListener("beforeunload", onHide);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("blur", onHide);
      window.removeEventListener("pagehide", onHide);
      window.removeEventListener("beforeunload", onHide);
      document.removeEventListener("visibilitychange", onVisibility);
      release(true);
    };
  }, [release]);

  return (
    <button
      type="button"
      disabled={!writeAddress}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        press();
      }}
      onPointerUp={() => release()}
      onPointerCancel={() => release()}
      onLostPointerCapture={() => release()}
      onContextMenu={(e) => e.preventDefault()}
      className={`flex min-w-[110px] select-none items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold text-white transition-all duration-150 disabled:opacity-40 ${
        held || flash || waiting
          ? "scale-95 bg-green-600 shadow-inner"
          : "bg-[#182126]"
      }`}
      style={{ touchAction: "none" }}
    >
      {(held || flash || waiting) && (
        <svg
          className="h-4 w-4 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeWidth="3"
            opacity="0.3"
          />
          <path
            d="M21 12a9 9 0 0 0-9-9"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      )}
      {label}
    </button>
  );
}

function ActionRow({
  label,
  action,
  reads,
}: {
  label: string;
  action: PneumaticAction;
  reads: ReadMap;
}) {
  const r = action.readAddress ? reads[action.readAddress] : undefined;
  const state = r?.error
    ? "ERR"
    : r?.value === undefined
      ? "—"
      : String(!!r.value);
  const on = !r?.error && !!r?.value;
  const currentValue = r?.error ? undefined : r?.value;

  // Spinner runs until this category's read value becomes true (target reached).
  const [pending, setPending] = useState(false);
  if (pending && currentValue === true) {
    setPending(false);
  }

  // Safety net so the spinner can't spin forever if the value never becomes true.
  useEffect(() => {
    if (!pending) return;
    const t = setTimeout(() => setPending(false), SPIN_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [pending]);

  return (
    <div className="flex items-center justify-between gap-4 rounded-md border border-[#D7DDE2] p-3">
      <div>
        <div className="text-sm font-medium text-[#17202B]">{label}</div>
        <div className="mt-1 flex items-center gap-2 text-xs text-[#687584]">
          <span
            className={`inline-block h-2.5 w-2.5 rounded-full ${
              on ? "bg-green-500" : "bg-gray-400"
            }`}
          />
          {state}
        </div>
      </div>
      <MomentaryButton
        label="COMMAND"
        writeAddress={action.writeAddress}
        waiting={pending}
        onPress={() => setPending(currentValue !== true)}
        onSuperseded={() => setPending(false)}
      />
    </div>
  );
}

const emptyAction = { readAddress: "", writeAddress: "" };

function AddValveForm({
  initial,
  onAdd,
  onCancel,
}: {
  initial?: PneumaticValve;
  onAdd: (v: Omit<PneumaticValve, "id">) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [xLabel, setXLabel] = useState(initial?.xLabel ?? "Open");
  const [yLabel, setYLabel] = useState(initial?.yLabel ?? "Close");
  const [x, setX] = useState<PneumaticAction>(initial?.x ?? emptyAction);
  const [y, setY] = useState<PneumaticAction>(initial?.y ?? emptyAction);

  const input =
    "w-full rounded-md border border-[#D1D8DE] bg-white px-2 py-1.5 text-sm text-[#17202B]";

  const group = (
    title: string,
    setTitle: (s: string) => void,
    a: PneumaticAction,
    setA: (a: PneumaticAction) => void,
  ) => (
    <div className="space-y-2 rounded-md border border-[#D7DDE2] p-3">
      <input
        className={input}
        placeholder="Category name"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <input
        className={input}
        placeholder="Read address"
        value={a.readAddress}
        onChange={(e) => setA({ ...a, readAddress: e.target.value.trim() })}
      />
      <input
        className={input}
        placeholder="Write address (momentary)"
        value={a.writeAddress}
        onChange={(e) => setA({ ...a, writeAddress: e.target.value.trim() })}
      />
    </div>
  );

  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  const valid =
    name.trim() &&
    xLabel.trim() &&
    yLabel.trim() &&
    x.readAddress &&
    x.writeAddress &&
    y.readAddress &&
    y.writeAddress;

  // Read-only check: every address must exist on the PLC and be readable as BOOL.
  const verifyAndAdd = async () => {
    setChecking(true);
    setError("");
    try {
      const paths = [
        x.readAddress,
        x.writeAddress,
        y.readAddress,
        y.writeAddress,
      ];
      const res = await fetch("/api/read-plc-vars", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paths: [...new Set(paths)] }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || "Cannot reach the PLC. Valve not added.");
        return;
      }
      const bad = paths.filter((p) => {
        const r = json.data[p];
        return !r || r.error || typeof r.value !== "boolean";
      });
      if (bad.length > 0) {
        setError(
          `Cannot read as BOOL: ${[...new Set(bad)].join(", ")}. Valve not added.`,
        );
        return;
      }
      onAdd({
        name: name.trim(),
        xLabel: xLabel.trim(),
        yLabel: yLabel.trim(),
        x,
        y,
      });
    } catch {
      setError("Cannot reach the PLC. Valve not added.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="space-y-3 rounded-lg border border-[#D7DDE2] bg-[#F9FAFA] p-4">
      <input
        className={input}
        placeholder="Valve name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <div className="grid grid-cols-2 gap-3">
        {group(xLabel, setXLabel, x, setX)}
        {group(yLabel, setYLabel, y, setY)}
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-[#D1D8DE] bg-white px-4 py-2 text-xs font-medium"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={!valid || checking}
          onClick={() => void verifyAndAdd()}
          className="rounded-md bg-[#182126] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
        >
          {checking ? "Checking..." : initial ? "Save valve" : "Add valve"}
        </button>
      </div>
    </div>
  );
}

interface PneumaticsDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

// Content unmounts on close, which releases any held momentary button.
export function PneumaticsDialog({ isOpen, onClose }: PneumaticsDialogProps) {
  if (!isOpen) {
    return null;
  }

  return <PneumaticsGate onClose={onClose} />;
}

// Mounted only while open, so the warning is shown on every open.
function PneumaticsGate({ onClose }: { onClose: () => void }) {
  const [acknowledged, setAcknowledged] = useState(false);

  if (!acknowledged) {
    return (
      <ConfirmDialog
        isOpen
        danger
        title="Open Pneumatics Setup?"
        message="Check the machine situation first. Pneumatic actions can be dangerous: COMMAND buttons write directly to the machine and move valves. Make sure the area is clear and be aware of your actions."
        confirmLabel="Yes, I understand"
        onCancel={onClose}
        onConfirm={() => setAcknowledged(true)}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 px-4"
      onMouseDown={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg bg-white shadow-xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <PneumaticsContent onClose={onClose} />
      </div>
    </div>
  );
}

function PneumaticsContent({ onClose }: { onClose: () => void }) {
  const { valves, addValve, updateValve, removeValve } = usePneumaticValves();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<PneumaticValve | null>(null);
  const [pendingAdd, setPendingAdd] = useState<{
    id?: string;
    data: Omit<PneumaticValve, "id">;
  } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PneumaticValve | null>(
    null,
  );
  const [reads, setReads] = useState<ReadMap>({});

  const addressKey = valves
    .flatMap((v) => [v.x.readAddress, v.y.readAddress])
    .filter(Boolean)
    .join("|");

  useEffect(() => {
    const paths = addressKey ? addressKey.split("|") : [];
    if (paths.length === 0) return;
    let cancelled = false;

    const poll = async () => {
      try {
        const res = await fetch("/api/read-plc-vars", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paths }),
        });
        const json = await res.json();
        if (!cancelled && json.success) setReads(json.data);
      } catch {
        // keep last values; next poll retries
      }
    };

    void poll();
    const id = setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [addressKey]);

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[#17202B]">Pneumatics</h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setAdding(true);
            }}
            className="rounded-md bg-[#182126] px-4 py-2 text-xs font-semibold text-white"
          >
            + Add valve
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[#D1D8DE] bg-white px-4 py-2 text-xs font-medium text-[#607080]"
          >
            Close
          </button>
        </div>
      </div>

      {(adding || editing) && (
        <AddValveForm
          key={editing?.id ?? "new"}
          initial={editing ?? undefined}
          onCancel={() => {
            setAdding(false);
            setEditing(null);
          }}
          onAdd={(data) => setPendingAdd({ id: editing?.id, data })}
        />
      )}

      {valves.length === 0 && !adding && (
        <p className="text-sm text-[#687584]">No valves yet.</p>
      )}

      {valves.map((valve) => (
        <div
          key={valve.id}
          className="space-y-3 rounded-lg border border-[#D7DDE2] bg-[#F9FAFA] p-4"
        >
          <div className="flex items-center justify-between">
            <span className="font-medium text-[#17202B]">{valve.name}</span>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setAdding(false);
                  setEditing(valve);
                }}
                className="text-xs text-blue-600 hover:underline"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setPendingDelete(valve)}
                className="text-xs text-red-600 hover:underline"
              >
                Delete
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <ActionRow label={valve.xLabel} action={valve.x} reads={reads} />
            <ActionRow label={valve.yLabel} action={valve.y} reads={reads} />
          </div>
        </div>
      ))}

      <ConfirmDialog
        isOpen={pendingAdd !== null}
        title={pendingAdd?.id ? "Save Valve Changes?" : "Add Valve?"}
        message={`${pendingAdd?.id ? "Save changes to" : "Add"} valve "${pendingAdd?.data.name ?? ""}" with the entered read/write addresses? Its COMMAND buttons will write to the machine.`}
        confirmLabel={pendingAdd?.id ? "Yes, Save" : "Yes, Add"}
        onCancel={() => setPendingAdd(null)}
        onConfirm={() => {
          if (pendingAdd) {
            if (pendingAdd.id) updateValve(pendingAdd.id, pendingAdd.data);
            else addValve(pendingAdd.data);
          }
          setPendingAdd(null);
          setAdding(false);
          setEditing(null);
        }}
      />

      <ConfirmDialog
        isOpen={pendingDelete !== null}
        title="Delete Valve?"
        message={`Are you sure you want to delete valve "${pendingDelete?.name ?? ""}"?`}
        confirmLabel="Yes, Delete"
        danger
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) removeValve(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
