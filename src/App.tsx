import { useEffect, useMemo, useState } from "react";

import { Header } from "./components/layout/Header";
import { JointGrid } from "./components/joints/JointGrid";
import { RegisterClientModal } from "./components/modals/RegisterClientModal";

import { usePLCTags } from "./hooks/usePLCTags";
import { useClientsStorage } from "./hooks/useClientsStorage";

function App() {
  const [registerClientOpen, setRegisterClientOpen] = useState(false);

  const { clients, selectedClientId, hasClient, loaded, saveClient } =
    useClientsStorage();
  useClientsStorage();

  useEffect(() => {
    if (loaded && !hasClient) {
      setRegisterClientOpen(true);
    }
  }, [loaded, hasClient]);

  const { machine, error } = usePLCTags(clients[0]);

  const sensorCount = machine.sensors.length;

  const actualJoints = useMemo(
    () => machine.joints.slice(0, sensorCount),
    [machine.joints, sensorCount],
  );

  return (
    <div className="mt-0 min-h-screen bg-[#1e1e1e] px-10 pt-4">
      <Header
        clients={clients}
        selectedClientId={selectedClientId}
        connected={machine.connected}
        onRegisterClient={() => setRegisterClientOpen(true)}
        onResetError={() => {}}
      />

      <main className="p-4">
        {error && (
          <div className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {!error && <JointGrid joints={actualJoints} />}
      </main>

      <RegisterClientModal
        isOpen={registerClientOpen}
        onClose={() => setRegisterClientOpen(false)}
        onSave={saveClient}
        initialClient={hasClient ? clients[0] : undefined}
      />
    </div>
  );
}

export default App;
