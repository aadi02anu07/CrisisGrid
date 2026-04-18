// ─── CrisisGrid API Layer ─────────────────────────────────────────────────────
// All communication with the backend lives here.
// Import from this file everywhere — never write raw fetch() in components.

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// ─── Types ────────────────────────────────────────────────────────────────────

export type IncidentType = "accident" | "fire" | "medical" | "flood" | "other";
export type Severity     = "low" | "medium" | "high" | "critical";
export type Status       = "active" | "resolved";

export interface Incident {
  _id: string;
  type: IncidentType;
  description: string;
  severity: Severity;
  status: Status;
  location: {
    type: "Point";
    coordinates: [number, number]; // [lng, lat]
    lat: number;
    lng: number;
  };
  image: string | null;
  reportedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiMeta {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface IncidentFilters {
  type?: IncidentType;
  severity?: Severity;
  status?: Status;
  page?: number;
  limit?: number;
}

export interface CreateIncidentPayload {
  type: IncidentType;
  description: string;
  severity: Severity;
  location: { lat: number; lng: number };
  image?: string;
  reportedBy?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const json = await res.json();

  if (!res.ok || !json.success) {
    throw new Error(json.message || `API error: ${res.status}`);
  }

  return json as T;
}

// ─── Incidents ────────────────────────────────────────────────────────────────

export async function fetchIncidents(
  filters: IncidentFilters = {}
): Promise<{ data: Incident[]; meta: ApiMeta }> {
  const params = new URLSearchParams(
    Object.entries(filters)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => [k, String(v)])
  ).toString();

  return apiFetch<{ success: true; data: Incident[]; meta: ApiMeta }>(
    `/api/incidents${params ? `?${params}` : ""}`
  );
}

export async function fetchIncidentById(
  id: string
): Promise<{ data: Incident }> {
  return apiFetch<{ success: true; data: Incident }>(`/api/incidents/${id}`);
}

export async function createIncident(
  payload: CreateIncidentPayload
): Promise<{ data: Incident }> {
  return apiFetch<{ success: true; data: Incident }>("/api/incidents", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateIncident(
  id: string,
  updates: Partial<Pick<Incident, "status" | "severity" | "description" | "image">>
): Promise<{ data: Incident }> {
  return apiFetch<{ success: true; data: Incident }>(`/api/incidents/${id}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
}

export async function fetchNearbyIncidents(
  lat: number,
  lng: number,
  radiusKm = 10
): Promise<{ data: Incident[]; meta: { total: number; radiusKm: number } }> {
  return apiFetch(`/api/incidents/nearby?lat=${lat}&lng=${lng}&radius=${radiusKm}`);
}

export async function checkHealth(): Promise<{ status: string; uptime: number }> {
  const res = await fetch(`${API_BASE}/health`);
  return res.json();
}
