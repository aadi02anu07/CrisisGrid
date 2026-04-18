"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Sidebar, type ViewKey } from "@/components/crisis/sidebar"
import { MobileNav } from "@/components/crisis/mobile-nav"
import { MapView } from "@/components/crisis/map-view"
import { FloatingControls } from "@/components/crisis/floating-controls"
import { IncidentPanel } from "@/components/crisis/incident-panel"
import { ReportFlow } from "@/components/crisis/report-flow"
import { VolunteerPanel } from "@/components/crisis/volunteer-panel"
import { Dashboard } from "@/components/crisis/dashboard"
import { Toast, type ToastData } from "@/components/crisis/toast"
import { useIncidents } from "@/hooks/useIncidents"
import type { Incident } from "@/lib/api"

// ── Severity label → filter key mapping ──────────────────────────────────────
// Your existing filter uses "critical"|"medium"|"low" as Set values.
// The backend uses "critical"|"high"|"medium"|"low".
// We pass both through — MapView should already handle these strings.

export default function Page() {
  const [view, setView]                     = useState<ViewKey>("map")
  const [selectedIncident, setSelectedIncident] = useState<string | null>(null)
  const [reportOpen, setReportOpen]         = useState(false)
  const [volunteerMode, setVolunteerMode]   = useState(false)
  const [filter, setFilter]                 = useState<{ severities: Set<string> }>({
    severities: new Set(["critical", "high", "medium", "low"]),
  })
  const [refreshing, setRefreshing]         = useState(false)
  const [toasts, setToasts]                 = useState<ToastData[]>([])

  // ── Real incidents from backend ──────────────────────────────────────────
  const { incidents, loading, total, wsConnected, refresh } = useIncidents({
    onNewIncident: (incident: Incident) => {
      pushToast({
        id: `new-${incident._id}`,
        title: `New ${incident.severity} incident`,
        description: `${incident.type.charAt(0).toUpperCase() + incident.type.slice(1)} — ${incident.description.slice(0, 60)}`,
        severity: incident.severity as ToastData["severity"],
      })
    },
    onUpdateIncident: (incident: Incident) => {
      if (incident.status === "resolved") {
        pushToast({
          id: `resolved-${incident._id}`,
          title: "Incident resolved",
          description: incident.description.slice(0, 60),
          severity: "low",
        })
      }
    },
  })

  // ── WS connection toast ──────────────────────────────────────────────────
  useEffect(() => {
    if (wsConnected) {
      pushToast({
        id: "ws-connected",
        title: "Live feed active",
        description: "Real-time updates connected",
        severity: "low",
      })
    }
  }, [wsConnected])

  function pushToast(toast: ToastData) {
    setToasts((prev) => [...prev, toast])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== toast.id))
    }, 5000)
  }

  function handleSelect(key: ViewKey) {
    if (key === "report") {
      setReportOpen(true)
      return
    }
    if (key === "volunteer") {
      setVolunteerMode(true)
      setView("map")
      return
    }
    setView(key)
    if (key !== "map") setSelectedIncident(null)
  }

  async function handleRefresh() {
    setRefreshing(true)
    await refresh()
    setRefreshing(false)
    pushToast({
      id: `refresh-${Date.now()}`,
      title: "Grid synced",
      description: `${total} active incidents · live`,
      severity: "low",
    })
  }

  const showingIncident        = !!selectedIncident && view === "map"
  const showingVolunteerPanel  = volunteerMode && view === "map" && !showingIncident

  return (
    <main className="relative flex h-screen w-screen overflow-hidden bg-background text-foreground">
      <Sidebar active={view} onSelect={handleSelect} />

      {/* Main content region */}
      <div className="relative flex-1 md:pl-[72px]">
        <AnimatePresence mode="wait">
          {view === "map" && (
            <motion.div
              key="map"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0"
            >
              {/* ↓ Pass real incidents + loading state to MapView */}
              <MapView
                selectedId={selectedIncident}
                onSelect={setSelectedIncident}
                volunteerMode={volunteerMode}
                filter={filter}
                incidents={incidents}        // ← ADD THIS PROP
                loading={loading}            // ← ADD THIS PROP
              />
              <FloatingControls
                onReport={() => setReportOpen(true)}
                volunteerMode={volunteerMode}
                onVolunteerToggle={setVolunteerMode}
                filter={filter}
                onFilterChange={(s) => setFilter({ severities: s })}
                onRefresh={handleRefresh}
                refreshing={refreshing}
              />
            </motion.div>
          )}

          {view === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0"
            >
              {/* ↓ Pass real incidents to Dashboard */}
              <Dashboard
                onOpenMap={() => setView("map")}
                onSelectIncident={(id) => {
                  setSelectedIncident(id)
                  setView("map")
                }}
                incidents={incidents}        // ← ADD THIS PROP
              />
            </motion.div>
          )}

          {view === "settings" && (
            <motion.div
              key="settings"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center p-10"
            >
              <div className="max-w-md rounded-2xl border border-white/5 bg-white/[0.02] p-8 text-center">
                <h2 className="text-xl font-semibold text-white">Settings</h2>
                <p className="mt-2 text-sm text-slate-400">
                  Configure notifications, dispatch zones, and integrations from your
                  admin console.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Panels overlay */}
      {/* ↓ Pass all incidents so IncidentPanel can look up by id without a fetch */}
      <IncidentPanel
        incidentId={showingIncident ? selectedIncident : null}
        onClose={() => setSelectedIncident(null)}
        incidents={incidents}              // ← ADD THIS PROP
      />
      <VolunteerPanel
        open={showingVolunteerPanel}
        onClose={() => setVolunteerMode(false)}
      />

      {/* Report flow — onSuccess adds toast when backend confirms */}
      <ReportFlow
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        onSuccess={(incident: Incident) => {          // ← ADD THIS PROP
          pushToast({
            id: `reported-${incident._id}`,
            title: "Incident reported",
            description: `${incident.type} marked as ${incident.severity}`,
            severity: incident.severity as ToastData["severity"],
          })
        }}
      />

      {/* Toasts */}
      <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 md:right-6 md:top-6">
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <Toast
              key={t.id}
              toast={t}
              onDismiss={() =>
                setToasts((prev) => prev.filter((x) => x.id !== t.id))
              }
            />
          ))}
        </AnimatePresence>
      </div>

      <MobileNav active={view} onSelect={handleSelect} />
    </main>
  )
}
