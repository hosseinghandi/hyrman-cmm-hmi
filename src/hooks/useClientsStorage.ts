import { useEffect, useState } from "react";
import type { ClientFormData } from "../types/form";

const CLIENTS_KEY = "machine-control-clients";
const ACTIVE_CLIENT_KEY = "machine-control-active-client";

export function useClientsStorage() {
  const [clients, setClients] = useState<ClientFormData[]>([]);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(CLIENTS_KEY);

    if (saved) {
      try {
        const savedClients = JSON.parse(saved) as ClientFormData[];

        if (savedClients.length > 0) {
          const client = savedClients[0];

          setClients([client]);
          setSelectedClientId(
            localStorage.getItem(ACTIVE_CLIENT_KEY) ?? client.clientId,
          );
        }
      } catch {
        localStorage.removeItem(CLIENTS_KEY);
        localStorage.removeItem(ACTIVE_CLIENT_KEY);
      }
    }

    setLoaded(true);
  }, []);

  function saveClient(client: ClientFormData) {
    localStorage.setItem(CLIENTS_KEY, JSON.stringify([client]));
    localStorage.setItem(ACTIVE_CLIENT_KEY, client.clientId);

    setClients([client]);
    setSelectedClientId(client.clientId);
  }

  return {
    clients,
    selectedClientId,
    hasClient: clients.length > 0,
    loaded,
    saveClient,
  };
}
