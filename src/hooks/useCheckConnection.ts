import { useCallback, useState } from "react";

export interface CheckResult {
  name: string;
  success: boolean | null;
  message?: string;
}

const INITIAL_CHECKS: CheckResult[] = [
  {
    name: "Backend server",
    success: null,
  },
  {
    name: "Router TCP connection",
    success: null,
  },
  {
    name: "ADS connection",
    success: null,
  },
  {
    name: "PLC Runtime",
    success: null,
  },
];

export function useCheckConnection() {
  const [checking, setChecking] = useState(false);

  const [checks, setChecks] = useState<CheckResult[]>(INITIAL_CHECKS);

  const runCheck = useCallback(async () => {
    setChecking(true);

    setChecks(
      INITIAL_CHECKS.map((check) => ({
        ...check,
      })),
    );

    try {
      // ======================================================
      // 1. CHECK BACKEND
      // ======================================================

      const backendResponse = await fetch("http://localhost:3001/");

      if (!backendResponse.ok) {
        throw new Error(`Backend returned HTTP ${backendResponse.status}`);
      }

      const backendData = await backendResponse.json();

      const backendConnected = true;

      // ======================================================
      // 2. CHECK PLC / ADS
      // ======================================================

      let adsConnected = false;
      let adsMessage = "";

      let plcConnected = false;
      let plcMessage = "";

      try {
        const plcResponse = await fetch("http://localhost:3001/api/read-plc");

        const plcData = await plcResponse.json();

        if (!plcResponse.ok) {
          throw new Error(plcData.error || "PLC connection failed");
        }

        if (plcData.success) {
          adsConnected = true;
          adsMessage = "ADS connection successful";

          plcConnected = true;
          plcMessage = "PLC Runtime responding";
        } else {
          adsConnected = false;
          adsMessage = plcData.error || "ADS connection failed";

          plcConnected = false;
          plcMessage = "PLC Runtime not responding";
        }
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "PLC communication failed";

        adsConnected = false;
        adsMessage = message;

        plcConnected = false;
        plcMessage = "PLC Runtime not responding";
      }

      // ======================================================
      // 3. ROUTER TCP CONNECTION
      // ======================================================
      //
      // The browser cannot open a raw TCP socket to:
      //
      // 192.168.0.11:48898
      //
      // Your existing backend does that connection internally.
      //
      // Therefore:
      //
      // ADS successful = router path is working.
      //
      // We use that existing connection as the router check.
      //

      const routerConnected = adsConnected;

      const routerMessage = routerConnected
        ? "Router TCP connection is working"
        : "Router connection could not be verified";

      // ======================================================
      // 4. UPDATE CHECKLIST
      // ======================================================

      setChecks([
        {
          name: "Backend server",
          success: backendConnected,
          message: backendData.value
            ? "Backend is running"
            : "Backend is running",
        },

        {
          name: "Router TCP connection",
          success: routerConnected,
          message: routerMessage,
        },

        {
          name: "ADS connection",
          success: adsConnected,
          message: adsMessage,
        },

        {
          name: "PLC Runtime",
          success: plcConnected,
          message: plcMessage,
        },
      ]);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Cannot reach backend server";

      setChecks([
        {
          name: "Backend server",
          success: false,
          message,
        },

        {
          name: "Router TCP connection",
          success: false,
          message: "Backend is not reachable",
        },

        {
          name: "ADS connection",
          success: false,
          message: "Backend is not reachable",
        },

        {
          name: "PLC Runtime",
          success: false,
          message: "Backend is not reachable",
        },
      ]);
    } finally {
      setChecking(false);
    }
  }, []);

  const resetChecks = useCallback(() => {
    setChecks(
      INITIAL_CHECKS.map((check) => ({
        ...check,
      })),
    );
  }, []);

  const isSuccess =
    !checking && checks.every((check) => check.success === true);

  const hasFailed =
    !checking && checks.some((check) => check.success === false);

  const hasResult = checks.some((check) => check.success !== null);

  return {
    checking,
    checks,
    isSuccess,
    hasFailed,
    hasResult,
    runCheck,
    resetChecks,
  };
}
