"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search,
  Locate,
  SlidersHorizontal,
  RotateCw,
  Siren,
  Bell,
  Command,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { SEVERITY_META, type Severity } from "@/lib/crisis-data"

interface FloatingControlsProps {
  onReport: () => void
  volunteerMode: boolean
  onVolunteerToggle: (v: boolean) => void
  filter: { severities: Set<string> }
  onFilterChange: (severities: Set<string>) => void
  onRefresh: () => void
  refreshing: boolean
}

export function FloatingControls({
  onReport,
  volunteerMode,
  onVolunteerToggle,
  filter,
  onFilterChange,
  onRefresh,
  refreshing,
}: FloatingControlsProps) {
  const [filterOpen, setFilterOpen] = useState(false)

  return (
    <>
      {/* Top search + volunteer toggle */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between md:p-5">
        {/* Search */}
        <div className="pointer-events-auto flex w-full items-center gap-2 rounded-full border border-white/10 bg-[#0f1524]/80 px-4 py-2.5 shadow-lg backdrop-blur-xl md:w-[420px]">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search location, incident, or unit..."
            className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <kbd className="hidden items-center gap-1 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 md:inline-flex">
            <Command className="h-3 w-3" />K
          </kbd>
        </div>

        {/* Right side: volunteer + notifications */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#0f1524]/80 text-slate-300 backdrop-blur-xl transition hover:border-white/20 hover:text-white"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#FF3B3B] shadow-[0_0_8px_rgba(255,59,59,0.9)]" />
          </button>

          <button
            onClick={() => onVolunteerToggle(!volunteerMode)}
            className={cn(
              "flex h-10 items-center gap-2 rounded-full border px-3 text-sm font-medium backdrop-blur-xl transition",
              volunteerMode
                ? "border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E]"
                : "border-white/10 bg-[#0f1524]/80 text-slate-300 hover:text-white",
            )}
            aria-pressed={volunteerMode}
          >
            <span
              className={cn(
                "relative flex h-4 w-7 rounded-full transition-colors",
                volunteerMode ? "bg-[#22C55E]" : "bg-slate-600",
              )}
            >
              <motion.span
                className="absolute top-0.5 h-3 w-3 rounded-full bg-white"
                animate={{ left: volunteerMode ? 14 : 2 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            </span>
            Volunteer
          </button>
        </div>
      </div>

      {/* Right side controls */}
      <div className="pointer-events-none absolute right-4 top-1/2 z-30 flex -translate-y-1/2 flex-col gap-2 md:right-5">
        <ControlButton label="My Location" icon={Locate} onClick={() => {}} />
        <ControlButton
          label="Filter"
          icon={SlidersHorizontal}
          onClick={() => setFilterOpen((v) => !v)}
          active={filterOpen}
        />
        <ControlButton
          label="Refresh"
          icon={RotateCw}
          onClick={onRefresh}
          spinning={refreshing}
        />

        <AnimatePresence>
          {filterOpen && (
            <motion.div
              initial={{ opacity: 0, x: 20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="pointer-events-auto absolute right-14 top-12 w-56 rounded-xl border border-white/10 bg-[#0f1524]/95 p-3 shadow-2xl backdrop-blur-xl"
            >
              <p className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Severity
              </p>
              <div className="flex flex-col gap-1">
                {(["critical", "medium", "low"] as Severity[]).map((sev) => {
                  const meta = SEVERITY_META[sev]
                  const checked = filter.severities.has(sev)
                  return (
                    <label
                      key={sev}
                      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-slate-200 transition hover:bg-white/5"
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={checked}
                        onChange={() => {
                          const next = new Set(filter.severities)
                          if (checked) next.delete(sev)
                          else next.add(sev)
                          onFilterChange(next)
                        }}
                      />
                      <span
                        className={cn(
                          "flex h-4 w-4 items-center justify-center rounded border transition",
                          checked ? "border-transparent" : "border-white/20",
                        )}
                        style={checked ? { backgroundColor: meta.color } : undefined}
                      >
                        {checked && (
                          <svg viewBox="0 0 12 12" className="h-3 w-3 text-white">
                            <path
                              d="M2 6.5L5 9.5L10 3.5"
                              stroke="currentColor"
                              strokeWidth="2"
                              fill="none"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </span>
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: meta.color }}
                      />
                      {meta.label}
                    </label>
                  )
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Emergency FAB bottom-left */}
      <motion.button
        onClick={onReport}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="pointer-events-auto absolute bottom-20 left-4 z-30 flex items-center gap-2.5 rounded-full bg-gradient-to-br from-[#FF3B3B] to-[#b91c1c] px-5 py-3.5 text-sm font-semibold text-white shadow-2xl shadow-[#FF3B3B]/30 md:bottom-6 md:left-6"
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
        </span>
        <Siren className="h-4 w-4" />
        Report Emergency
      </motion.button>
    </>
  )
}

function ControlButton({
  label,
  icon: Icon,
  onClick,
  active,
  spinning,
}: {
  label: string
  icon: React.ComponentType<{ className?: string }>
  onClick: () => void
  active?: boolean
  spinning?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "pointer-events-auto group relative flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-xl transition",
        active
          ? "border-[#3B82F6]/40 bg-[#3B82F6]/10 text-[#3B82F6]"
          : "border-white/10 bg-[#0f1524]/80 text-slate-300 hover:border-white/20 hover:text-white",
      )}
      aria-label={label}
    >
      <Icon className={cn("h-4 w-4", spinning && "animate-spin")} />
      <span className="pointer-events-none absolute right-full mr-2 whitespace-nowrap rounded-md border border-white/10 bg-[#0f1524]/95 px-2 py-1 text-xs font-medium text-white opacity-0 shadow-lg backdrop-blur-md transition-opacity group-hover:opacity-100">
        {label}
      </span>
    </button>
  )
}
