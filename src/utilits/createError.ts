export type ErrorType = "server" | "plc" | "read" | "websocket" | "unknown";
export type PLCError = { type: ErrorType; title: string; message: string };

export default function createError(
  type: ErrorType,
  message?: string,
): PLCError {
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
          message || "The HMI server is running, but the PLC is not connected.",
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
