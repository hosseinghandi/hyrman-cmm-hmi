import { useCallback, useRef, useState } from "react";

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

const REQUEST_TIMEOUT = 5000;

export function useCheckConnection() {
  const [checking, setChecking] = useState(false);

  const [checks, setChecks] = useState<CheckResult[]>(INITIAL_CHECKS);

  // Prevent two connection checks from running
  // at the same time.
  const checkRunningRef = useRef(false);

  const runCheck = useCallback(async () => {
    // --------------------------------------------------------
    // PREVENT MULTIPLE CHECKS
    // --------------------------------------------------------

    if (checkRunningRef.current) {
      return;
    }

    checkRunningRef.current = true;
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

      let backendConnected = false;
      let backendMessage = "";

      try {
        const backendResponse = await fetchWithTimeout(
          "http://localhost:3001/",
          REQUEST_TIMEOUT,
        );

        if (!backendResponse.ok) {
          throw new Error(`Backend returned HTTP ${backendResponse.status}`);
        }

        const backendData = await backendResponse.json();

        backendConnected = true;

        backendMessage = backendData.value
          ? "Backend is running"
          : "Backend is running";
      } catch (error) {
        backendConnected = false;

        backendMessage =
          error instanceof Error
            ? error.message
            : "Cannot reach backend server";
      }

      // ======================================================
      // 2. CHECK ADS / PLC
      // ======================================================

      let adsConnected = false;
      let adsMessage = "";

      let plcConnected = false;
      let plcMessage = "";

      if (backendConnected) {
        try {
          const plcResponse = await fetchWithTimeout(
            "http://localhost:3001/api/read-plc",
            REQUEST_TIMEOUT,
          );

          if (!plcResponse.ok) {
            let errorMessage = `PLC request returned HTTP ${plcResponse.status}`;

            try {
              const errorData = await plcResponse.json();

              if (errorData.error) {
                errorMessage = errorData.error;
              }
            } catch {
              // Ignore JSON parsing error.
            }

            throw new Error(errorMessage);
          }

          const plcData = await plcResponse.json();

          if (plcData.success) {
            // ----------------------------------------------
            // ADS
            // ----------------------------------------------

            adsConnected = true;
            adsMessage = "ADS connection successful";

            // ----------------------------------------------
            // PLC Runtime
            // ----------------------------------------------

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
      } else {
        adsConnected = false;
        adsMessage = "Backend is not reachable";

        plcConnected = false;
        plcMessage = "Backend is not reachable";
      }

      // ======================================================
      // 3. ROUTER TCP CONNECTION
      // ======================================================
      //
      // The browser cannot directly open:
      //
      // 192.168.0.11:48898
      //
      // Therefore we use the existing ADS/PLC connection
      // as confirmation that the router path is working.
      //

      const routerConnected = adsConnected;

      const routerMessage = routerConnected
        ? "Router TCP connection is working"
        : "Router connection could not be verified";

      // ======================================================
      // 4. UPDATE RESULTS
      // ======================================================

      setChecks([
        {
          name: "Backend server",
          success: backendConnected,
          message: backendMessage,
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
        error instanceof Error ? error.message : "Connection check failed";

      setChecks([
        {
          name: "Backend server",
          success: false,
          message,
        },

        {
          name: "Router TCP connection",
          success: false,
          message: "Connection check failed",
        },

        {
          name: "ADS connection",
          success: false,
          message: "Connection check failed",
        },

        {
          name: "PLC Runtime",
          success: false,
          message: "Connection check failed",
        },
      ]);
    } finally {
      // ------------------------------------------------------
      // VERY IMPORTANT
      // ------------------------------------------------------
      //
      // Always unlock the check, even if an error happens.
      //

      checkRunningRef.current = false;
      setChecking(false);
    }
  }, []);

  const resetChecks = useCallback(() => {
    // Don't reset while a check is running.
    if (checkRunningRef.current) {
      return;
    }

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

// ==========================================================
// FETCH WITH TIMEOUT
// ==========================================================

async function fetchWithTimeout(
  url: string,
  timeout: number,
): Promise<Response> {
  const controller = new AbortController();

  const timeoutId = window.setTimeout(() => {
    controller.abort();
  }, timeout);

  try {
    return await fetch(url, {
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error(
        `Connection check timed out after ${timeout / 1000} seconds`,
      );
    }

    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
}
