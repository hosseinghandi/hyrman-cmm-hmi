import { useEffect, useMemo, useState } from "react";
import { Header } from "./components/layout/Header";
import { JointGrid } from "./components/joints/JointGrid";
import { RegisterClientModal } from "./components/modals/RegisterClientModal";
import { ResetErrorModal } from "./components/modals/ResetErrorModal";
import { usePLCTags } from "./hooks/usePLCTags";
import { useClientsStorage } from "./hooks/useClientsStorage";

function App() {
  const [registerClientOpen, setRegisterClientOpen] = useState(false);
  const [resetErrorOpen, setResetErrorOpen] = useState(false);

  const { clients, selectedClientId, hasClient, loaded, saveClient } =
    useClientsStorage();

  useEffect(() => {
    if (loaded && !hasClient) {
      setRegisterClientOpen(true);
    }
  }, [loaded, hasClient]);

  const { machine, error } = usePLCTags(clients[0], selectedClientId);

  const dataIsAvailable =
    machine.plcData.joints.length > 0 &&
    machine.plcData.axisControl.length > 0 &&
    machine.plcData.sensors.length > 0 &&
    machine.plcData.info !== null;
  console.log(dataIsAvailable);
  return (
    <div className="mt-0 min-h-screen bg-[#1e1e1e] px-10 pt-4">
      <Header
        clients={clients}
        selectedClientId={selectedClientId}
        connected={machine.connected}
        onRegisterClient={() => setRegisterClientOpen(true)}
        onResetError={() => setResetErrorOpen(true)}
      />

      <main className="p-4  mt-2">
        {error && (
          <div className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}
        {!error && dataIsAvailable ? (
          <JointGrid PLCData={machine.plcData} />
        ) : (
          <h1>Loading....</h1>
        )}
      </main>

      <RegisterClientModal
        isOpen={registerClientOpen}
        onClose={() => setRegisterClientOpen(false)}
        onSave={saveClient}
        initialClient={hasClient ? clients[0] : undefined}
      />

      <ResetErrorModal
        isOpen={resetErrorOpen}
        onClose={() => setResetErrorOpen(false)}
      />
    </div>
  );
}

export default App;
