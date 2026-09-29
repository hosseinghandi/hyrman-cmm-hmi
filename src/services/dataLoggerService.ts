import type {
  AddressGroup,
  DataLoggerStatus,
  HistorySample,
  TrackedAddress,
} from "../types/dataLogger";

function formatUrl(path: string, backendUrl?: string): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  if (!backendUrl) {
    return cleanPath;
  }
  return `${backendUrl.replace(/\/+$/, "")}${cleanPath}`;
}

async function safeJsonFetch<T>(
  url: string,
  options?: RequestInit,
  defaultErrorMessage = "Request failed",
): Promise<T> {
  const response = await fetch(url, options);
  const contentType = response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    const text = await response.text().catch(() => "");
    throw new Error(
      `Server error (${response.status}): Expected JSON but received ${contentType || "HTML"}. ${text.slice(0, 100)}`,
    );
  }

  const result = await response.json();

  if (!response.ok || (result && result.success === false)) {
    throw new Error(result?.error || defaultErrorMessage);
  }

  return (result?.data !== undefined ? result.data : result) as T;
}

export const dataLoggerService = {
  async getStatus(backendUrl = ""): Promise<DataLoggerStatus> {
    const url = formatUrl("/api/data-logger/status", backendUrl);
    const data = await safeJsonFetch<{
      addresses?: TrackedAddress[];
      groups?: AddressGroup[];
    }>(url, undefined, "Failed to get tracking status");

    return {
      addresses: Array.isArray(data?.addresses) ? data.addresses : [],
      groups: Array.isArray(data?.groups) ? data.groups : [],
    };
  },

  async getTrackedAddresses(backendUrl = ""): Promise<TrackedAddress[]> {
    const status = await this.getStatus(backendUrl);
    return status.addresses;
  },

  async startTracking(
    address: string,
    displayName: string,
    backendUrl = "",
    groupIds: string[] = [],
  ): Promise<TrackedAddress> {
    const url = formatUrl("/api/data-logger/start-tracking", backendUrl);
    return safeJsonFetch<TrackedAddress>(
      url,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, displayName, groupIds }),
      },
      "Failed to start tracking",
    );
  },

  async createGroup(
    name: string,
    addressIds: string[],
    backendUrl = "",
  ): Promise<AddressGroup> {
    const url = formatUrl("/api/data-logger/groups", backendUrl);
    return safeJsonFetch<AddressGroup>(
      url,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, addressIds }),
      },
      "Failed to create group",
    );
  },

  async updateGroup(
    id: string,
    name: string,
    addressIds: string[],
    backendUrl = "",
  ): Promise<AddressGroup> {
    const url = formatUrl(`/api/data-logger/groups/${id}`, backendUrl);
    return safeJsonFetch<AddressGroup>(
      url,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, addressIds }),
      },
      "Failed to update group",
    );
  },

  async deleteGroup(id: string, backendUrl = ""): Promise<void> {
    const url = formatUrl(`/api/data-logger/groups/${id}`, backendUrl);
    await safeJsonFetch(url, { method: "DELETE" }, "Failed to delete group");
  },

  async updateAddressGroups(
    id: string,
    groupIds: string[],
    backendUrl = "",
  ): Promise<TrackedAddress> {
    const url = formatUrl("/api/data-logger/update-groups", backendUrl);
    return safeJsonFetch<TrackedAddress>(
      url,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, groupIds }),
      },
      "Failed to update address groups",
    );
  },

  async removeTracking(address: string, backendUrl = ""): Promise<void> {
    const url = formatUrl("/api/data-logger/remove-tracking", backendUrl);
    await safeJsonFetch(
      url,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address }),
      },
      "Failed to remove tracking",
    );
  },

  async getSamples(
    trackedAddressId: string,
    backendUrl = "",
  ): Promise<HistorySample[]> {
    const url = formatUrl(
      `/api/data-logger/samples/${trackedAddressId}`,
      backendUrl,
    );
    return safeJsonFetch<HistorySample[]>(
      url,
      undefined,
      "Failed to get samples",
    );
  },
};
