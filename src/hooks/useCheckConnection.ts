import { useEffect, useState } from "react";

interface ConnectionStatus {
  backend: boolean;
  plcConnected: boolean;
  islocal: boolean;
}

export function useCheckConnection() {
  const [backendRunning, setBackendRunning] = useState(false);
  const [plcConnected, setPlcConnected] = useState(false);
  const [isLocal, setIsLocal] = useState(false);
  const [checked, setChecked] = useState(false);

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
        console.log(data);
        setIsLocal(data.islocal);
        setBackendRunning(data.backend === true);
        setPlcConnected(data.plcConnected === true);
      } catch (error) {
        console.error("HMI server connection error:", error);

        if (cancelled) {
          return;
        }

        setBackendRunning(false);
        setPlcConnected(false);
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
  };
}
