import { useEffect, useState } from "react";

import type { Machine } from "../types/machine";
import type { ClientFormData } from "../types/form";
import type { PlcData } from "../types/PLCData";

const API_URL = "http://localhost:3001";
const WS_URL = "ws://localhost:3001";

export function usePLCTags(
  client: ClientFormData | undefined,
  clientName: string,
) {
  const [machine, setMachine] = useState<Machine>({
    name: clientName,
    connected: false,
    joints: [],
    sensors: [],
    axisCtrl: [],
  });

  const [error, setError] = useState("");

  /*
  |--------------------------------------------------------------------------
  | CONNECT TO PLC
  |--------------------------------------------------------------------------
  |
  | React asks the backend to connect to the PLC.
  |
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

      const response = await fetch(`${API_URL}/api/StartConnectingPLC`, {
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

      setMachine((previous) => ({
        ...previous,
        name: client.name,
        connected: true,
      }));

      setError("");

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
  | CONNECT TO BACKEND WEBSOCKET
  |--------------------------------------------------------------------------
  |
  | After the PLC connection succeeds, React opens ONE WebSocket.
  |
  | The backend will push data to us.
  |
  */
  useEffect(() => {
    if (!client) {
      setMachine((previous) => ({
        ...previous,
        name: "",
        connected: false,
        joints: [],
        sensors: [],
        axisCtrl: [],
      }));

      setError("");

      return;
    }

    let socket: WebSocket | undefined;
    let cancelled = false;

    async function start() {
      /*
      | First connect backend -> PLC.
      */
      const connected = await connectToPLC();

      if (!connected || cancelled) {
        return;
      }

      /*
      |--------------------------------------------------------------------------
      | OPEN WEBSOCKET
      |--------------------------------------------------------------------------
      */

      socket = new WebSocket(WS_URL);

      /*
      | WebSocket connection established.
      */
      socket.onopen = () => {
        console.log("WebSocket connected");
      };

      /*
      |--------------------------------------------------------------------------
      | RECEIVE PLC CHANGES
      |--------------------------------------------------------------------------
      |
      | The backend sends one of:
      |
      | plc-joints
      | plc-sensors
      | plc-control
      |
      | We update only the part of Machine that changed.
      |
      */
      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);

          /*
          |--------------------------------------------------------------------------
          | JOINTS CHANGED
          |--------------------------------------------------------------------------
          */

          if (message.type === "plc-joints") {
            const joints = message.data as PlcData["joints"];

            setMachine((previous) => ({
              ...previous,
              joints: Array.isArray(joints) ? joints : [],
              connected: true,
            }));

            return;
          }

          /*
          |--------------------------------------------------------------------------
          | SENSORS CHANGED
          |--------------------------------------------------------------------------
          */

          if (message.type === "plc-sensors") {
            const sensors = message.data as PlcData["sensors"];

            setMachine((previous) => ({
              ...previous,
              sensors: Array.isArray(sensors) ? sensors : [],
              connected: true,
            }));

            return;
          }

          /*
          |--------------------------------------------------------------------------
          | CONTROL CHANGED
          |--------------------------------------------------------------------------
          */

          if (message.type === "plc-control") {
            const axisCtrl = message.data as PlcData["axisCtrl"];

            setMachine((previous) => ({
              ...previous,
              axisCtrl: Array.isArray(axisCtrl) ? axisCtrl : [],
              connected: true,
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

        setMachine((previous) => ({
          ...previous,
          connected: false,
        }));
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
    |
    | When the client changes or App is unmounted,
    | close the WebSocket.
    |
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
