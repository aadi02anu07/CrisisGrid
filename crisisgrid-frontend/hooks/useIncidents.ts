// ─── useIncidents ─────────────────────────────────────────────────────────────
// Single source of truth for all incident data + real-time updates.
// Use this hook in page.tsx and pass incidents down as props.

"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import {
  API_BASE,
  fetchIncidents,
  type Incident,
  type IncidentFilters,
} from "@/lib/api";

interface UseIncidentsOptions {
  filters?: IncidentFilters;
  /** Called when a real-time incident arrives (use to push a toast) */
  onNewIncident?: (incident: Incident) => void;
  onUpdateIncident?: (incident: Incident) => void;
}

export function useIncidents({
  filters,
  onNewIncident,
  onUpdateIncident,
}: UseIncidentsOptions = {}) {
  const [incidents, setIncidents]   = useState<Incident[]>([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState<string | null>(null);
  const [total, setTotal]           = useState(0);
  const [wsConnected, setWsConnected] = useState(false);

  const socketRef = useRef<Socket | null>(null);

  // ── Fetch all incidents ──────────────────────────────────────────────────
  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, meta } = await fetchIncidents(filters);
      setIncidents(data);
      setTotal(meta.total);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load incidents");
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Initial load ─────────────────────────────────────────────────────────
  useEffect(() => {
    load();
  }, [load]);

  // ── Socket.io real-time layer ─────────────────────────────────────────────
  useEffect(() => {
    const socket = io(API_BASE, {
      transports: ["websocket"],
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("[WS] Connected →", socket.id);
      setWsConnected(true);
    });

    socket.on("disconnect", (reason) => {
      console.warn("[WS] Disconnected:", reason);
      setWsConnected(false);
    });

    socket.on("newIncident", ({ data }: { data: Incident }) => {
      setIncidents((prev) => {
        // Avoid duplicates on reconnect
        if (prev.some((i) => i._id === data._id)) return prev;
        return [data, ...prev];
      });
      setTotal((t) => t + 1);
      onNewIncident?.(data);
    });

    socket.on("updateIncident", ({ data }: { data: Incident }) => {
      setIncidents((prev) =>
        prev.map((i) => (i._id === data._id ? data : i))
      );
      onUpdateIncident?.(data);
    });

    return () => {
      socket.disconnect();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    incidents,
    loading,
    error,
    total,
    wsConnected,
    /** Call this on the refresh button */
    refresh: load,
  };
}
