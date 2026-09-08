import { useEffect, useMemo, useState } from "react";

import { Header } from "./components/layout/Header";
import { JointGrid } from "./components/joints/JointGrid";
import { RegisterClientModal } from "./components/modals/RegisterClientModal";

import { usePLCTags } from "./hooks/usePLCTags";
import { useDataSelection } from "./hooks/useDataSelection";

import type { ClientFormData } from "./types/form";

function App() {
  const [clients, setClients] = useState<ClientFormData[]>([]);

  const [selectedClientId, setSelectedClientId] = useState("");

  const [registerClientOpen, setRegisterClientOpen] = useState(false);

  /*
   * ============================================================
   * PLC DATA
   * ============================================================
   */

  const { machine, error } = usePLCTags();

  /*
   * ============================================================
   * JOINT IDS
   *
   * These are the actual IDs assigned by usePLCTags.
   *
   * Example:
   *
   * [1, 2, 3, 4, 5, ..., 12]
   * ============================================================
   */

  const jointIds = useMemo(
    () => machine.joints.map((joint) => joint.id),
    [machine.joints],
  );

  /*
   * ============================================================
   * SENSOR COUNT
   *
   * We intentionally do NOT inspect sensor data yet.
   * ============================================================
   */

  const sensorCount = machine.sensors.length;

  /*
   * ============================================================
   * USER DATA SELECTION
   * ============================================================
   */

  const {
    selection,

    setJointVisible,
    setSensorVisible,

    isJointVisible,
    isSensorVisible,
  } = useDataSelection(jointIds, sensorCount);

  /*
   * ============================================================
   * DISPLAY-ONLY FILTER
   *
   * IMPORTANT:
   *
   * machine.joints is NOT changed.
   *
   * We create a separate array only for rendering.
   * ============================================================
   */

  const visibleJoints = useMemo(
    () => machine.joints.filter((joint) => isJointVisible(joint.id)),
    [machine.joints, selection.joints],
  );

  /*
   * ============================================================
   * CLIENT INITIALIZATION
   * ============================================================
   */

  useEffect(() => {
    const saved = localStorage.getItem("machine-control-clients");

    if (!saved) {
      setRegisterClientOpen(true);
      return;
    }

    try {
      const savedClients = JSON.parse(saved) as ClientFormData[];

      setClients(savedClients);

      setSelectedClientId(
        localStorage.getItem("machine-control-active-client") || "",
      );
    } catch {
      setRegisterClientOpen(true);
    }
  }, []);

  /*
   * ============================================================
   * SAVE CLIENT
   * ============================================================
   */

  function saveClient(client: ClientFormData) {
    localStorage.setItem("machine-control-clients", JSON.stringify([client]));

    localStorage.setItem("machine-control-active-client", client.clientId);

    setClients([client]);

    setSelectedClientId(client.clientId);

    setRegisterClientOpen(false);
  }

  return (
    <div className="mt-0 min-h-screen bg-[#1e1e1e] pt-4 px-10">
      {/* ========================================================
          HEADER
      ======================================================== */}

      <Header
        clients={clients}
        selectedClientId={selectedClientId}
        connected={machine.connected}
        onRegisterClient={() => setRegisterClientOpen(true)}
        onResetError={() => {}}
        /*
         * Data selection is controlled by the Header's
         * Settings button.
         */

        jointIds={jointIds}
        sensorCount={sensorCount}
        isJointVisible={isJointVisible}
        isSensorVisible={isSensorVisible}
        setJointVisible={setJointVisible}
        setSensorVisible={setSensorVisible}
      />

      {/* ========================================================
          MAIN CONTENT
      ======================================================== */}

      <main className="p-4">
        {/* PLC ERROR */}

        {error && (
          <div className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* JOINTS */}

        <JointGrid joints={visibleJoints} />

        {/*
         * ======================================================
         * SENSOR DISPLAY
         *
         * NOT IMPLEMENTED YET.
         *
         * We only determine sensorCount and allow selection
         * through Settings.
         * ======================================================
         */}
      </main>

      {/* ========================================================
          REGISTER CLIENT MODAL
      ======================================================== */}

      <RegisterClientModal
        isOpen={registerClientOpen}
        onClose={() => setRegisterClientOpen(false)}
        onSave={saveClient}
        initialClient={clients[0]}
      />
    </div>
  );
}

export default App;
