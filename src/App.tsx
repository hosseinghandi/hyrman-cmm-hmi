import { useEffect, useMemo, useState } from "react";

import { Header } from "./components/layout/Header";
import { JointGrid } from "./components/joints/JointGrid";
import { RegisterClientModal } from "./components/modals/RegisterClientModal";

import { usePLCTags } from "./hooks/usePLCTags";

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
   * SENSOR COUNT
   *
   * The number of sensors determines how many joints
   * are displayed.
   *
   * 6 sensors  -> 6 joints
   * 12 sensors -> 12 joints
   * 20 sensors -> 20 joints
   * ============================================================
   */

  const sensorCount = machine.sensors.length;

  /*
   * ============================================================
   * JOINTS
   *
   * Only take as many joints as there are sensors.
   *
   * machine.joints itself is NOT modified.
   * ============================================================
   */

  const actualJoints = useMemo(
    () => machine.joints.slice(0, sensorCount),
    [machine.joints, sensorCount],
  );

  /*
   * ============================================================
   * CLIENT INITIALIZATION
   * ============================================================
   */

  useEffect(() => {
    const saved = localStorage.getItem("machine-control-clients");

    /*
     * No client saved.
     */

    if (!saved) {
      setRegisterClientOpen(true);
      return;
    }

    try {
      const savedClients = JSON.parse(saved) as ClientFormData[];

      /*
       * No valid clients.
       */

      if (savedClients.length === 0) {
        setRegisterClientOpen(true);
        return;
      }

      /*
       * There should only be ONE client.
       */

      const client = savedClients[0];

      setClients([client]);

      setSelectedClientId(
        localStorage.getItem("machine-control-active-client") ||
          client.clientId,
      );
    } catch {
      setRegisterClientOpen(true);
    }
  }, []);

  /*
   * ============================================================
   * SAVE CLIENT
   *
   * Saving a new client replaces the previous client.
   * ============================================================
   */

  function saveClient(client: ClientFormData) {
    localStorage.setItem("machine-control-clients", JSON.stringify([client]));

    localStorage.setItem("machine-control-active-client", client.clientId);

    setClients([client]);

    setSelectedClientId(client.clientId);

    setRegisterClientOpen(false);
  }

  /*
   * ============================================================
   * RENDER
   * ============================================================
   */

  return (
    <div className="mt-0 min-h-screen bg-[#1e1e1e] px-10 pt-4">
      {/* ========================================================
          HEADER
      ======================================================== */}

      <Header
        clients={clients}
        selectedClientId={selectedClientId}
        connected={machine.connected}
        onRegisterClient={() => setRegisterClientOpen(true)}
        onResetError={() => {}}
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

        <JointGrid joints={actualJoints} />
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
