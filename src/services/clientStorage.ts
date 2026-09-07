import type { ClientFormData } from "../components/modals/RegisterClientModal";

const CLIENTS_STORAGE_KEY = "machine-control-clients";
const ACTIVE_CLIENT_STORAGE_KEY = "machine-control-active-client";

export function getClients(): ClientFormData[] {
  const storedClients = localStorage.getItem(CLIENTS_STORAGE_KEY);

  if (!storedClients) {
    return [];
  }

  try {
    const parsed = JSON.parse(storedClients);

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveClient(client: ClientFormData): void {
  // Remove the previous client completely.
  localStorage.removeItem(CLIENTS_STORAGE_KEY);
  localStorage.removeItem(ACTIVE_CLIENT_STORAGE_KEY);

  // Save the new client.
  localStorage.setItem(CLIENTS_STORAGE_KEY, JSON.stringify([client]));

  // Mark this client as active.
  localStorage.setItem(ACTIVE_CLIENT_STORAGE_KEY, client.clientId);
}

export function clearClient(): void {
  localStorage.removeItem(CLIENTS_STORAGE_KEY);
  localStorage.removeItem(ACTIVE_CLIENT_STORAGE_KEY);
}

export function getActiveClientId(): string {
  return localStorage.getItem(ACTIVE_CLIENT_STORAGE_KEY) ?? "";
}

export function saveActiveClientId(clientId: string): void {
  localStorage.setItem(ACTIVE_CLIENT_STORAGE_KEY, clientId);
}
