import { useEffect, useState } from "react";
import type { Machine } from "../types/machine";
import type { ClientFormData } from "../types/form";
import type { PlcData } from "../types/PLCData";
import createError from "../utilits/createError";
import type { PLCError } from "../utilits/createError";
const WS_URL =
  window.location.protocol === "https:"
    ? `wss://${window.location.host}/ws`
    : `ws://${window.location.host}/ws`;

// Main hook
export function usePLCTags(
  client: ClientFormData | undefined,
  clientName: string,
  serverSideRendering: boolean,
) {
  const [machine, setMachine] = useState<Machine>({
    name: clientName,
    connected: false,
    plcData: {
      joints: [],
      sensors: [],
      axisControl: [],
      info: null,
      ethercat: [],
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
          ethercat: data.ethercat,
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
    if (!client && !serverSideRendering) {
      setMachine({
        name: "",
        connected: false,
        plcData: {
          joints: [],
          sensors: [],
          axisControl: [],
          info: null,
          ethercat: [],
        },
      });

      setError(null);

      return;
    }

    let socket: WebSocket | undefined;
    let cancelled = false;

    async function start() {
      setError(null);

      // ============================================================
      // SERVER-SIDE MODE
      // ============================================================
      // Beckhoff Node server is already connected to the PLC.
      // Do NOT call StartConnectingPLC.
      // Just read the existing PLC data.
      // ============================================================

      if (serverSideRendering) {
        console.log("Server-side mode: using existing PLC connection");

        const readSuccess = await readPLCOnce();
        console.log(readSuccess);
        if (!readSuccess || cancelled) {
          return;
        }
      }

      // ============================================================
      // MANUAL MODE
      // ============================================================
      // No central PLC connection is being used.
      // Connect using the saved PLC configuration.
      // ============================================================
      else {
        console.log("Manual mode: connecting to PLC");

        const connected = await connectToPLC();

        if (!connected || cancelled) {
          return;
        }

        const readSuccess = await readPLCOnce();

        if (!readSuccess || cancelled) {
          return;
        }
      }

      // ============================================================
      // WEBSOCKET
      // ============================================================

      socket = new WebSocket(WS_URL);

      socket.onopen = () => {
        if (cancelled) {
          return;
        }

        console.log("WebSocket connected");

        setError(null);
      };

      socket.onmessage = (event) => {
        if (cancelled) {
          return;
        }

        try {
          const message = JSON.parse(event.data);

          console.log("WebSocket message:", message);

          // ========================================================
          // CONNECTION STATUS
          // ========================================================

          if (message.type === "connection-status") {
            const backend = message.data?.backend === true;
            const plcConnected = message.data?.plcConnected === true;

            setMachine((previous) => ({
              ...previous,
              connected: backend && plcConnected,
            }));

            if (!backend) {
              setError(createError("server"));
            } else if (!plcConnected) {
              setError(createError("plc"));
            } else {
              setError(null);
            }

            return;
          }

          if (message.type === "etherct-control") {
            setMachine((previous) => ({
              ...previous,
              connected: true,
              plcData: {
                ...previous.plcData,
                ethercat: Array.isArray(message.data) ? message.data : [],
              },
            }));

            return;
          }

          // ========================================================
          // JOINTS
          // ========================================================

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

          // ========================================================
          // SENSORS
          // ========================================================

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

          // ========================================================
          // CONTROL
          // ========================================================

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

          // ========================================================
          // INFO
          // ========================================================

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

          // ========================================================
          // PLC ERROR
          // ========================================================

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

      // ============================================================
      // WEBSOCKET CLOSED
      // ============================================================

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

      // ============================================================
      // WEBSOCKET ERROR
      // ============================================================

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

    // ============================================================
    // CLEANUP
    // ============================================================

    return () => {
      cancelled = true;

      if (socket) {
        socket.close();
        socket = undefined;
      }
    };
  }, [client, clientName, serverSideRendering]);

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
