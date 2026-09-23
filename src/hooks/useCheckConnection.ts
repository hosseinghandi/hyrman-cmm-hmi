import { useEffect, useState } from "react";

interface ConnectionStatus {
  backend: boolean;
  plcConnected: boolean;
  isLocal: boolean;
  clientName: string;
}

export function useCheckConnection() {
  const [backendRunning, setBackendRunning] = useState(false);
  const [plcConnected, setPlcConnected] = useState(false);
  const [isLocal, setIsLocal] = useState(false);
  const [checked, setChecked] = useState(false);
  const [currentClientId, setcurrentClientId] = useState(
    "ServerSide rendering",
  );

  useEffect(() => {
    let cancelled = false;

    async function checkConnection() {
      try {
        const response = await fetch("/api/status");

        if (!response.ok) {
          throw new Error(`Server returned ${response.status}`);
        }

        const data: ConnectionStatus = await response.json();

        if (cancelled) {
          return;
        }

        console.log("API status:", data);

        setBackendRunning(data.backend);
        setcurrentClientId(data.clientName);
        setPlcConnected(data.plcConnected);
        setIsLocal(data.isLocal);
      } catch (error) {
        console.error("HMI server connection error:", error);

        if (cancelled) {
          return;
        }

        setBackendRunning(false);
        setPlcConnected(false);
        setIsLocal(false);
      } finally {
        if (!cancelled) {
          setChecked(true);
        }
      }
    }

    checkConnection();

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    backendRunning,
    plcConnected,
    checked,
    isLocal,
    currentClientId,
  };
}
