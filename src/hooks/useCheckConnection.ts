// import { useCallback, useRef, useState } from "react";

// export type CheckStatus = "idle" | "checking" | "success" | "error" | "warning";

// export interface CheckResult {
//   name: string;
//   status: CheckStatus;
//   message?: string;
// }

// const INITIAL_CHECKS: CheckResult[] = [
//   {
//     name: "Backend server",
//     status: "idle",
//   },
//   {
//     name: "Router TCP connection",
//     status: "idle",
//   },
//   {
//     name: "ADS connection",
//     status: "idle",
//   },
//   {
//     name: "PLC Runtime",
//     status: "idle",
//   },
// ];

// const REQUEST_TIMEOUT = 5000;

// export function useCheckConnection() {
//   const [checking, setChecking] = useState(false);

//   const [checks, setChecks] = useState<CheckResult[]>(INITIAL_CHECKS);

//   const checkRunningRef = useRef(false);

//   const runCheck = useCallback(async () => {
//     if (checkRunningRef.current) {
//       return;
//     }

//     checkRunningRef.current = true;
//     setChecking(true);

//     // --------------------------------------------------------
//     // SHOW "CHECKING" IMMEDIATELY
//     // --------------------------------------------------------

//     setChecks(
//       INITIAL_CHECKS.map((check) => ({
//         ...check,
//         status: "checking",
//       })),
//     );

//     // ========================================================
//     // 1. BACKEND SERVER
//     // ========================================================

//     let backendStatus: CheckStatus = "error";
//     let backendMessage = "";

//     try {
//       const response = await fetchWithTimeout(
//         "http://localhost:3001/",
//         REQUEST_TIMEOUT,
//       );

//       if (!response.ok) {
//         throw new Error(`Backend returned HTTP ${response.status}`);
//       }

//       const data = await response.json();

//       backendStatus = "success";

//       backendMessage = data.value
//         ? "Backend is running and PLC is connected"
//         : "Backend is running";
//     } catch (error) {
//       backendStatus = "error";

//       backendMessage =
//         error instanceof Error ? error.message : "Cannot reach backend server";
//     }

//     // --------------------------------------------------------
//     // Update backend immediately
//     // --------------------------------------------------------

//     setChecks((current) =>
//       updateCheck(current, "Backend server", {
//         status: backendStatus,
//         message: backendMessage,
//       }),
//     );

//     // ========================================================
//     // IF BACKEND IS DOWN
//     // ========================================================

//     if (backendStatus !== "success") {
//       setChecks((current) => {
//         let updated = current;

//         updated = updateCheck(updated, "Router TCP connection", {
//           status: "warning",
//           message: "Cannot check because backend is unavailable",
//         });

//         updated = updateCheck(updated, "ADS connection", {
//           status: "warning",
//           message: "Cannot check because backend is unavailable",
//         });

//         updated = updateCheck(updated, "PLC Runtime", {
//           status: "warning",
//           message: "Cannot check because backend is unavailable",
//         });

//         return updated;
//       });

//       checkRunningRef.current = false;
//       setChecking(false);

//       return;
//     }

//     // ========================================================
//     // 2. PLC / ADS REQUEST
//     // ========================================================

//     let adsStatus: CheckStatus = "error";
//     let adsMessage = "";

//     let plcStatus: CheckStatus = "error";
//     let plcMessage = "";

//     try {
//       const response = await fetchWithTimeout(
//         "http://localhost:3001/api/read-plc",
//         REQUEST_TIMEOUT,
//       );

//       // ------------------------------------------------------
//       // HTTP ERROR
//       // ------------------------------------------------------

//       if (!response.ok) {
//         let errorMessage = `PLC request returned HTTP ${response.status}`;

//         try {
//           const errorData = await response.json();

//           if (errorData.error) {
//             errorMessage = errorData.error;
//           }
//         } catch {
//           // Ignore invalid JSON.
//         }

//         throw new Error(errorMessage);
//       }

//       // ------------------------------------------------------
//       // PARSE RESPONSE
//       // ------------------------------------------------------

//       const data = await response.json();

//       // ------------------------------------------------------
//       // SUCCESS
//       // ------------------------------------------------------

//       if (data.success) {
//         /*
//          * The request successfully passed through:
//          *
//          * Browser
//          *     ↓
//          * Express
//          *     ↓
//          * ADS client
//          *     ↓
//          * PLC
//          *
//          * Therefore ADS communication is working.
//          */

//         adsStatus = "success";
//         adsMessage = "ADS communication successful";

//         plcStatus = "success";
//         plcMessage = "PLC Runtime is responding";
//       } else {
//         /*
//          * Backend answered correctly,
//          * but PLC communication failed.
//          *
//          * Backend is therefore still healthy.
//          */

//         adsStatus = "error";

//         adsMessage = data.error || "ADS communication failed";

//         plcStatus = "error";

//         plcMessage = "PLC Runtime did not respond";
//       }
//     } catch (error) {
//       const message =
//         error instanceof Error ? error.message : "PLC communication failed";

//       /*
//        * Important:
//        *
//        * We do NOT mark the backend as failed here.
//        *
//        * The backend already answered successfully.
//        */

//       adsStatus = "error";
//       adsMessage = message;

//       plcStatus = "error";
//       plcMessage = "PLC Runtime could not be reached";
//     }

//     // ========================================================
//     // 3. ROUTER TCP
//     // ========================================================

//     /*
//      * Browser cannot directly test:
//      *
//      * 192.168.0.11:48898
//      *
//      * without a backend endpoint.
//      *
//      * So:
//      *
//      * ADS success
//      *     ↓
//      * router path is very likely working
//      *
//      * ADS failure
//      *     ↓
//      * router cannot be confirmed
//      */

//     let routerStatus: CheckStatus;
//     let routerMessage: string;

//     if (adsStatus === "success") {
//       routerStatus = "success";
//       routerMessage = "Router path confirmed through ADS communication";
//     } else {
//       routerStatus = "warning";
//       routerMessage =
//         "Router TCP connection could not be independently verified";
//     }

//     // ========================================================
//     // 4. UPDATE REMAINING RESULTS
//     // ========================================================

//     setChecks((current) => [
//       ...current.map((check) => {
//         switch (check.name) {
//           case "Router TCP connection":
//             return {
//               ...check,
//               status: routerStatus,
//               message: routerMessage,
//             };

//           case "ADS connection":
//             return {
//               ...check,
//               status: adsStatus,
//               message: adsMessage,
//             };

//           case "PLC Runtime":
//             return {
//               ...check,
//               status: plcStatus,
//               message: plcMessage,
//             };

//           default:
//             return check;
//         }
//       }),
//     ]);

//     // ========================================================
//     // FINISH
//     // ========================================================

//     checkRunningRef.current = false;
//     setChecking(false);
//   }, []);

//   // ==========================================================
//   // RESET
//   // ==========================================================

//   const resetChecks = useCallback(() => {
//     if (checkRunningRef.current) {
//       return;
//     }

//     setChecks(
//       INITIAL_CHECKS.map((check) => ({
//         ...check,
//       })),
//     );
//   }, []);

//   // ==========================================================
//   // OVERALL STATUS
//   // ==========================================================

//   const isSuccess =
//     !checking && checks.every((check) => check.status === "success");

//   const hasFailed =
//     !checking && checks.some((check) => check.status === "error");

//   const hasWarning =
//     !checking && checks.some((check) => check.status === "warning");

//   const hasResult = checks.some((check) => check.status !== "idle");

//   return {
//     checking,
//     checks,

//     isSuccess,
//     hasFailed,
//     hasWarning,
//     hasResult,

//     runCheck,
//     resetChecks,
//   };
// }

// // ==========================================================
// // UPDATE ONE CHECK
// // ==========================================================

// function updateCheck(
//   checks: CheckResult[],
//   name: string,
//   update: Partial<CheckResult>,
// ): CheckResult[] {
//   return checks.map((check) =>
//     check.name === name
//       ? {
//           ...check,
//           ...update,
//         }
//       : check,
//   );
// }

// // ==========================================================
// // FETCH WITH TIMEOUT
// // ==========================================================

// async function fetchWithTimeout(
//   url: string,
//   timeout: number,
// ): Promise<Response> {
//   const controller = new AbortController();

//   const timeoutId = window.setTimeout(() => {
//     controller.abort();
//   }, timeout);

//   try {
//     return await fetch(url, {
//       signal: controller.signal,
//     });
//   } catch (error) {
//     if (error instanceof DOMException && error.name === "AbortError") {
//       throw new Error(`Request timed out after ${timeout / 1000} seconds`);
//     }

//     throw error;
//   } finally {
//     window.clearTimeout(timeoutId);
//   }
// }
