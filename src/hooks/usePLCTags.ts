import { useEffect, useState } from "react";

import type { Machine } from "../types/machine";
import type { ClientFormData } from "../types/form";
import type { PlcData } from "../types/PLCData";

const WS_URL =
  window.location.protocol === "https:"
    ? `wss://${window.location.host}/ws`
    : `ws://${window.location.host}/ws`;

export function usePLCTags(
  client: ClientFormData | undefined,
  clientName: string,
) {
  const [machine, setMachine] = useState<Machine>({
    name: clientName,
    connected: false,
    plcData: {
      joints: [],
      sensors: [],
      axisControl: [],
      info: null,
    },
  });

  const [error, setError] = useState("");

  /*
  |--------------------------------------------------------------------------
  | CONNECT TO PLC
  |--------------------------------------------------------------------------
  */

  async function connectToPLC() {
    if (!client) {
      return false;
    }

    try {
      const plcConfig = {
        targetAmsNetId: client.targetAmsNetId,
        targetAdsPort: Number(client.targetAdsPort),
        routerAddress: client.routerAddress,
        routerTcpPort: Number(client.routerTcpPort),
        localAmsNetId: client.localAmsNetId,
        localAdsPort: Number(client.localAdsPort),
        rawClient: false,
      };

      const response = await fetch(`/api/StartConnectingPLC`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(plcConfig),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "PLC connection failed");
      }

      return true;
    } catch (error) {
      setMachine((previous) => ({
        ...previous,
        name: client.name,
        connected: false,
      }));

      setError(
        error instanceof Error ? error.message : "PLC connection failed",
      );

      return false;
    }
  }

  /*
  |--------------------------------------------------------------------------
  | READ PLC ONCE
  |--------------------------------------------------------------------------
  |
  | This happens only once after connecting to the PLC.
  |
  */

  async function readPLCOnce() {
    try {
      const response = await fetch(`/api/read-plc`);

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "PLC read failed");
      }

      const data = result.data as PlcData;

      console.log("Initial PLC data:", data);

      setMachine((previous) => ({
        ...previous,
        name: client?.name ?? clientName,
        connected: true,

        plcData: {
          joints: Array.isArray(data.joints) ? data.joints : [],
          sensors: Array.isArray(data.sensors) ? data.sensors : [],
          axisControl: Array.isArray(data.axisControl) ? data.axisControl : [],
          info: data.info,
        },
      }));

      setError("");

      return true;
    } catch (error) {
      console.error("Initial PLC read error:", error);

      setError(error instanceof Error ? error.message : "PLC read failed");

      return false;
    }
  }

  /*
  |--------------------------------------------------------------------------
  | CONNECT + INITIAL READ + WEBSOCKET
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (!client) {
      setMachine({
        name: "",
        connected: false,
        plcData: {
          joints: [],
          sensors: [],
          axisControl: [],
          info: null,
        },
      });

      setError("");

      return;
    }

    let socket: WebSocket | undefined;
    let cancelled = false;

    async function start() {
      /*
      |--------------------------------------------------------------------------
      | 1. CONNECT TO PLC
      |--------------------------------------------------------------------------
      */

      const connected = await connectToPLC();

      if (!connected || cancelled) {
        return;
      }

      /*
      |--------------------------------------------------------------------------
      | 2. READ PLC ONCE
      |--------------------------------------------------------------------------
      */

      const readSuccess = await readPLCOnce();

      if (!readSuccess || cancelled) {
        return;
      }

      /*
      |--------------------------------------------------------------------------
      | 3. OPEN WEBSOCKET
      |--------------------------------------------------------------------------
      |
      | After the initial read we do NOT poll/read PLC anymore.
      |
      | We only listen for ADS subscription changes.
      |
      */

      socket = new WebSocket(WS_URL);

      socket.onopen = () => {
        console.log("WebSocket connected");
      };

      /*
      |--------------------------------------------------------------------------
      | 4. LISTEN FOR CHANGES
      |--------------------------------------------------------------------------
      */

      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);

          console.log("WebSocket message:", message);

          /*
          |--------------------------------------------------------------------------
          | JOINTS CHANGED
          |--------------------------------------------------------------------------
          */

          if (message.type === "plc-joints") {
            setMachine((previous) => ({
              ...previous,
              connected: true,
              plcData: {
                ...previous.plcData,
                joints: Array.isArray(message.data) ? message.data : [],
              },
            }));

            return;
          }

          /*
          |--------------------------------------------------------------------------
          | SENSORS CHANGED
          |--------------------------------------------------------------------------
          */

          if (message.type === "plc-sensors") {
            setMachine((previous) => ({
              ...previous,
              connected: true,
              plcData: {
                ...previous.plcData,
                sensors: Array.isArray(message.data) ? message.data : [],
              },
            }));

            return;
          }

          /*
          |--------------------------------------------------------------------------
          | CONTROL CHANGED
          |--------------------------------------------------------------------------
          */

          if (message.type === "plc-control") {
            setMachine((previous) => ({
              ...previous,
              connected: true,
              plcData: {
                ...previous.plcData,
                axisControl: Array.isArray(message.data) ? message.data : [],
              },
            }));

            return;
          }

          /*
          |--------------------------------------------------------------------------
          | INFO CHANGED
          |--------------------------------------------------------------------------
          */

          if (message.type === "plc-info") {
            setMachine((previous) => ({
              ...previous,
              connected: true,
              plcData: {
                ...previous.plcData,
                info: message.data,
              },
            }));

            return;
          }

          /*
          |--------------------------------------------------------------------------
          | PLC ERROR
          |--------------------------------------------------------------------------
          */

          if (message.type === "plc-error") {
            setError(message.data || "PLC error");

            return;
          }
        } catch (error) {
          console.error("WebSocket message error:", error);
        }
      };

      /*
      |--------------------------------------------------------------------------
      | WEBSOCKET CLOSED
      |--------------------------------------------------------------------------
      */

      socket.onclose = () => {
        console.log("WebSocket disconnected");

        if (!cancelled) {
          setMachine((previous) => ({
            ...previous,
            connected: false,
          }));
        }
      };

      /*
      |--------------------------------------------------------------------------
      | WEBSOCKET ERROR
      |--------------------------------------------------------------------------
      */

      socket.onerror = () => {
        console.error("WebSocket connection error");

        setError("WebSocket connection failed");
      };
    }

    start();

    /*
    |--------------------------------------------------------------------------
    | CLEANUP
    |--------------------------------------------------------------------------
    */

    return () => {
      cancelled = true;

      if (socket) {
        socket.close();
      }
    };
  }, [client, clientName]);

  return {
    machine,
    error,
  };
}
