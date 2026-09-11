import { useEffect, useState } from "react";

import type { Machine } from "../types/machine";
import type { ClientFormData } from "../types/form";
import type { PlcData } from "../types/PLCData";

const WS_URL =
  window.location.protocol === "https:"
    ? `wss://${window.location.host}/ws`
    : `ws://${window.location.host}/ws`;

/*
|--------------------------------------------------------------------------
| ERROR TYPES
|--------------------------------------------------------------------------
*/

type ErrorType = "server" | "plc" | "read" | "websocket" | "unknown";

type PLCError = {
  type: ErrorType;
  title: string;
  message: string;
};

/*
|--------------------------------------------------------------------------
| CREATE FRIENDLY ERROR
|--------------------------------------------------------------------------
*/

function createError(type: ErrorType, message?: string): PLCError {
  switch (type) {
    case "server":
      return {
        type,
        title: "HMI Server Offline",
        message:
          "The HMI server cannot be reached. Make sure the server is running.",
      };

    case "plc":
      return {
        type,
        title: "PLC Connection Failed",
        message:
          message ||
          "The HMI server is running, but the PLC could not be connected. Check the PLC connection and network settings.",
      };

    case "read":
      return {
        type,
        title: "PLC Data Read Failed",
        message:
          message ||
          "The PLC is connected, but the HMI could not read the required data.",
      };

    case "websocket":
      return {
        type,
        title: "Communication Lost",
        message: "The connection between the HMI and server was lost.",
      };

    default:
      return {
        type: "unknown",
        title: "Connection Error",
        message:
          message ||
          "An unexpected error occurred while communicating with the machine.",
      };
  }
}

/*
|--------------------------------------------------------------------------
| HOOK
|--------------------------------------------------------------------------
*/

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

  const [error, setError] = useState<PLCError | null>(null);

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

      let response: Response;

      /*
      |--------------------------------------------------------------------------
      | CONTACT HMI SERVER
      |--------------------------------------------------------------------------
      */

      try {
        response = await fetch("/api/StartConnectingPLC", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(plcConfig),
        });
      } catch (error) {
        console.error("HMI server connection error:", error);

        throw createError("server");
      }

      /*
      |--------------------------------------------------------------------------
      | READ RESPONSE SAFELY
      |--------------------------------------------------------------------------
      |
      | Do not use response.json() directly.
      |
      | If the server is offline or returns an empty response,
      | response.json() can produce:
      |
      | "Unexpected end of JSON input"
      |
      */

      const text = await response.text();

      if (!text.trim()) {
        throw createError("server");
      }

      let result: any;

      try {
        result = JSON.parse(text);
      } catch (error) {
        console.error("Invalid server response:", text);

        throw createError(
          "server",
          "The HMI server returned an invalid response.",
        );
      }

      /*
      |--------------------------------------------------------------------------
      | PLC CONNECTION FAILED
      |--------------------------------------------------------------------------
      */

      if (!response.ok || !result.success) {
        throw createError(
          "plc",
          result.error || "The PLC connection could not be established.",
        );
      }

      console.log("PLC connection successful");

      return true;
    } catch (error) {
      console.error("PLC connection error:", error);

      setMachine((previous) => ({
        ...previous,
        name: client.name,
        connected: false,
      }));

      if (error && typeof error === "object" && "type" in error) {
        setError(error as PLCError);
      } else {
        setError(
          createError(
            "plc",
            error instanceof Error ? error.message : "PLC connection failed.",
          ),
        );
      }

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
      let response: Response;

      /*
      |--------------------------------------------------------------------------
      | CONTACT HMI SERVER
      |--------------------------------------------------------------------------
      */

      try {
        response = await fetch("/api/read-plc");
      } catch (error) {
        console.error("HMI server read error:", error);

        throw createError("server");
      }

      /*
      |--------------------------------------------------------------------------
      | READ RESPONSE SAFELY
      |--------------------------------------------------------------------------
      */

      const text = await response.text();

      if (!text.trim()) {
        throw createError("server");
      }

      let result: any;

      try {
        result = JSON.parse(text);
      } catch (error) {
        console.error("Invalid PLC read response:", text);

        throw createError(
          "server",
          "The HMI server returned an invalid response.",
        );
      }

      /*
      |--------------------------------------------------------------------------
      | PLC READ FAILED
      |--------------------------------------------------------------------------
      */

      if (!response.ok || !result.success) {
        throw createError(
          "read",
          result.error || "The PLC data could not be read.",
        );
      }

      const data = result.data as PlcData;

      console.log("Initial PLC data:", data);

      /*
      |--------------------------------------------------------------------------
      | UPDATE MACHINE
      |--------------------------------------------------------------------------
      */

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

      setError(null);

      return true;
    } catch (error) {
      console.error("Initial PLC read error:", error);

      if (error && typeof error === "object" && "type" in error) {
        setError(error as PLCError);
      } else {
        setError(
          createError(
            "read",
            error instanceof Error ? error.message : "PLC read failed.",
          ),
        );
      }

      setMachine((previous) => ({
        ...previous,
        connected: false,
      }));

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

      setError(null);

      return;
    }

    let socket: WebSocket | undefined;
    let cancelled = false;

    async function start() {
      /*
      |--------------------------------------------------------------------------
      | CLEAR PREVIOUS ERROR
      |--------------------------------------------------------------------------
      */

      setError(null);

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
      | 2. INITIAL PLC READ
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
      | From this point forward we do NOT manually poll the PLC.
      |
      | The backend ADS subscriptions provide updates whenever
      | the subscribed PLC data changes.
      |
      */

      socket = new WebSocket(WS_URL);

      /*
      |--------------------------------------------------------------------------
      | WEBSOCKET OPEN
      |--------------------------------------------------------------------------
      */

      socket.onopen = () => {
        if (cancelled) {
          return;
        }

        console.log("WebSocket connected");

        setError(null);
      };

      /*
      |--------------------------------------------------------------------------
      | WEBSOCKET MESSAGE
      |--------------------------------------------------------------------------
      */

      socket.onmessage = (event) => {
        if (cancelled) {
          return;
        }

        try {
          const message = JSON.parse(event.data);

          console.log("WebSocket message:", message);

          /*
          |--------------------------------------------------------------------------
          | JOINTS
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
          | SENSORS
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
          | CONTROL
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
          | INFO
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
            setMachine((previous) => ({
              ...previous,
              connected: false,
            }));

            setError(
              createError(
                "plc",
                message.data || "The PLC reported a communication error.",
              ),
            );

            return;
          }
        } catch (error) {
          console.error("WebSocket message parsing error:", error);
        }
      };

      /*
      |--------------------------------------------------------------------------
      | WEBSOCKET CLOSED
      |--------------------------------------------------------------------------
      */

      socket.onclose = () => {
        console.log("WebSocket disconnected");

        if (cancelled) {
          return;
        }

        setMachine((previous) => ({
          ...previous,
          connected: false,
        }));

        setError(createError("websocket"));
      };

      /*
      |--------------------------------------------------------------------------
      | WEBSOCKET ERROR
      |--------------------------------------------------------------------------
      */

      socket.onerror = (event) => {
        console.error("WebSocket connection error:", event);

        if (cancelled) {
          return;
        }

        setMachine((previous) => ({
          ...previous,
          connected: false,
        }));

        setError(createError("websocket"));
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
        socket = undefined;
      }
    };
  }, [client, clientName]);

  /*
  |--------------------------------------------------------------------------
  | RETURN
  |--------------------------------------------------------------------------
  */

  return {
    machine,
    error,
  };
}
