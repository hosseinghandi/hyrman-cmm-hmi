import type { ClientFormData } from "../../types/form";

interface ClientSelectorProps {
  clients: ClientFormData[];
  selectedClientId: string;
  serverClinetName: string;
  connected: boolean;
}

export function ClientSelector({
  clients,
  selectedClientId,
  serverClinetName,
  connected,
}: ClientSelectorProps) {
  const selectedClient = clients.find(
    (client) => client.clientId === selectedClientId,
  );

  return (
    <div className="flex items-center gap-3">
      {/* Connection indicator */}
      <div className="flex items-center gap-2">
        <span
          className={`h-3 w-3 rounded-full ${
            connected ? "animate-pulse bg-emerald-500" : "bg-red-500"
          }`}
        />
        <span
          className={`text-[11px] font-semibold uppercase tracking-wide ${
            connected ? "text-emerald-700" : "text-red-700"
          }`}
        >
          {connected ? "Connected" : "Disconnected"}
        </span>
      </div>

      {/* Machine / client information */}
      <div className="border-l border-[#D7DDE2] pl-4">
        {selectedClient ? (
          <div className="text-lg text-bold">{selectedClient.name}</div>
        ) : (
          <div className="text-[11px] text-gray-400">
            {serverClinetName
              ? `ServerOn:${serverClinetName}`
              : "No client registered"}
          </div>
        )}
      </div>
    </div>
  );
}
