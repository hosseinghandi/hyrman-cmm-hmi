import { useState } from "react";
import type { ClientFormData } from "../../types/client";

interface ConnectionChecklistProps {
  client: ClientFormData;
}

interface CheckResult {
  name: string;
  success: boolean | null;
  message?: string;
}

export function ConnectionChecklist({ client }: ConnectionChecklistProps) {
  const [checking, setChecking] = useState(false);

  const [checks, setChecks] = useState<CheckResult[]>([
    { name: "Backend server", success: null },
    { name: "Router TCP connection", success: null },
    { name: "ADS connection", success: null },
    { name: "PLC Runtime", success: null },
  ]);

  async function runCheck() {
    setChecking(true);

    setChecks([
      { name: "Backend server", success: null },
      { name: "Router TCP connection", success: null },
      { name: "ADS connection", success: null },
      { name: "PLC Runtime", success: null },
    ]);

    try {
      const response = await fetch(
        "http://localhost:3001/api/connection-check",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(client),
        },
      );

      const data = await response.json();

      setChecks([
        {
          name: "Backend server",
          success: data.backend,
          message: data.backend
            ? "Backend is running"
            : "Backend is not responding",
        },
        {
          name: "Router TCP connection",
          success: data.router,
          message: data.router
            ? `${client.routerAddress}:${client.routerTcpPort}`
            : data.routerError,
        },
        {
          name: "ADS connection",
          success: data.ads,
          message: data.ads ? "ADS connection successful" : data.adsError,
        },
        {
          name: "PLC Runtime",
          success: data.plcRuntime,
          message: data.plcRuntime
            ? `ADS state: ${data.plcState}`
            : data.plcRuntimeError,
        },
      ]);
    } catch (error) {
      setChecks([
        {
          name: "Backend server",
          success: false,
          message: "Cannot reach backend server",
        },
        {
          name: "Router TCP connection",
          success: false,
        },
        {
          name: "ADS connection",
          success: false,
        },
        {
          name: "PLC Runtime",
          success: false,
        },
      ]);
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-800">
          Connection Check
        </h3>

        <button
          type="button"
          onClick={runCheck}
          disabled={checking}
          className="rounded-md bg-gray-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {checking ? "Checking..." : "Run Check"}
        </button>
      </div>

      <div className="space-y-2">
        {checks.map((check) => (
          <div
            key={check.name}
            className="flex items-center justify-between rounded-md border border-gray-100 px-3 py-2"
          >
            <div>
              <p className="text-sm text-gray-700">{check.name}</p>

              {check.message && (
                <p className="text-xs text-gray-500">{check.message}</p>
              )}
            </div>

            <div className="text-lg">
              {check.success === null && (
                <span className="text-gray-400">—</span>
              )}

              {check.success === true && (
                <span className="font-bold text-green-600">✓</span>
              )}

              {check.success === false && (
                <span className="font-bold text-red-600">✕</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
