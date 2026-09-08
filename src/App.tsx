import { useEffect, useState } from "react";
import { Header } from "./components/layout/Header";
import { JointGrid } from "./components/joints/JointGrid";
import { RegisterClientModal } from "./components/modals/RegisterClientModal";
import { usePLCTags } from "./hooks/usePLCTags";
import type { ClientFormData } from "./types/form";

function App() {
  const [clients, setClients] = useState<ClientFormData[]>([]);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [registerClientOpen, setRegisterClientOpen] = useState(false);

  const { machine, error } = usePLCTags();

  useEffect(() => {
    const saved = localStorage.getItem("machine-control-clients");

    if (!saved) {
      setRegisterClientOpen(true);
      return;
    }

    const savedClients = JSON.parse(saved) as ClientFormData[];

    setClients(savedClients);

    setSelectedClientId(
      localStorage.getItem("machine-control-active-client") || "",
    );
  }, []);

  function saveClient(client: ClientFormData) {
    localStorage.setItem("machine-control-clients", JSON.stringify([client]));

    localStorage.setItem("machine-control-active-client", client.clientId);

    setClients([client]);
    setSelectedClientId(client.clientId);
    setRegisterClientOpen(false);
  }

  console.log(error);
  return (
    <div className="min-h-screen bg-gray-100">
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

        <JointGrid joints={machine.joints} />
      </main>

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
