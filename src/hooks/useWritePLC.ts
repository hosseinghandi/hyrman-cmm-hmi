import { useState } from "react";

const API_URL = "http://localhost:3001";

export function useWritePLC() {
  const [PlcWriteError, setPlcWriteError] = useState("");

  async function writePLC(path: string, value: unknown) {
    try {
      setPlcWriteError("");
      const response = await fetch(`${API_URL}/api/write-plc`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          path,
          value,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "PLC write failed");
      }

      return result.data;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "PLC write failed";

      setPlcWriteError(message);
      throw error;
    }
  }

  return {
    writePLC,
    PlcWriteError,
  };
}
