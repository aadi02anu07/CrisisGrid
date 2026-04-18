"use client"

import { motion, AnimatePresence } from "framer-motion"
import {
  X,
  Flame,
  HeartPulse,
  Car,
  Waves,
  Building2,
  ShieldAlert,
  Navigation,
  Share2,
  MapPin,
  Clock,
  Users,
  Radio,
} from "lucide-react"
import { INCIDENTS, SEVERITY_META, INCIDENT_TYPE_LABEL, type IncidentType } from "@/lib/crisis-data"
import { cn } from "@/lib/utils"

const TYPE_ICON: Record<IncidentType, React.ComponentType<{ className?: string }>> = {
  fire: Flame,
  medical: HeartPulse,
  accident: Car,
  flood: Waves,
  structural: Building2,
  security: ShieldAlert,
}

export function IncidentPanel({
  incidentId,
  onClose,
}: {
  incidentId: string | null
  onClose: () => void
}) {
  const incident = incidentId ? INCIDENTS.find((i) => i.id === incidentId) : null

  return (
    <AnimatePresence>
      {incident && (
        <motion.aside
          key={incident.id}
          initial={{ x: "100%", opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "100%", opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 32 }}
          className="fixed right-0 top-0 z-40 flex h-screen w-full flex-col border-l border-white/5 bg-[#0a0e17]/95 backdrop-blur-2xl md:w-[420px]"
          aria-label="Incident details"
        >
          <IncidentContent incidentId={incident.id} onClose={onClose} />
        </motion.aside>
      )}
    </AnimatePresence>
  )
}

function IncidentContent({
  incidentId,
  onClose,
}: {
  incidentId: string
  onClose: () => void
}) {
  const incident = INCIDENTS.find((i) => i.id === incidentId)!
  const meta = SEVERITY_META[incident.severity]
  const Icon = TYPE_ICON[incident.type]

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-slate-400">{incident.id}</span>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
            style={{ color: meta.color, backgroundColor: `${meta.color}1A` }}
          >
            <span
              className="dot-breath h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: meta.color, color: meta.color }}
            />
            {meta.label}
          </span>
        </div>
        <button
          onClick={onClose}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/5 hover:text-white"
          aria-label="Close panel"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-5 py-5">
        {/* Type icon + title */}
        <div className="flex items-start gap-3">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${meta.color}1A`, color: meta.color }}
          >
            <Icon className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {INCIDENT_TYPE_LABEL[incident.type]}
            </p>
            <h2 className="mt-0.5 text-lg font-semibold leading-tight text-white text-balance">
              {incident.title}
            </h2>
          </div>
        </div>

        {/* Meta grid */}
        <div className="mt-5 grid grid-cols-2 gap-2">
          <MetaTile icon={MapPin} label="Location" value={incident.location} />
          <MetaTile icon={Clock} label="Reported" value={incident.timeAgo} />
          <MetaTile icon={Users} label="Responders" value={`${incident.responders} on scene`} />
          <MetaTile icon={Navigation} label="Distance" value={`${incident.distanceKm} km`} />
        </div>

        {/* Description */}
        <div className="mt-5 rounded-xl border border-white/5 bg-white/[0.02] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Situation report
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-200">{incident.description}</p>
        </div>

        {/* Image placeholder preview */}
        <div className="mt-4 overflow-hidden rounded-xl border border-white/5">
          <div className="relative aspect-video bg-gradient-to-br from-slate-800 via-slate-900 to-[#0b0f19]">
            <div className="absolute inset-0 map-grid opacity-40" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-[11px] font-medium text-slate-300 backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF3B3B] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF3B3B]" />
                </span>
                Live feed · Unit 214
              </div>
            </div>
            {/* scan lines */}
            <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_3px,rgba(0,0,0,0.2)_3px,rgba(0,0,0,0.2)_4px)] opacity-40" />
          </div>
        </div>

        {/* Activity log */}
        <div className="mt-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Response timeline
          </p>
          <ol className="mt-3 space-y-0">
            <TimelineItem
              time="now"
              color={meta.color}
              title="Unit dispatched"
              detail="Engine 14 responding code 3"
              active
            />
            <TimelineItem
              time="1m ago"
              color="#3B82F6"
              title="Upgraded to critical"
              detail="Dispatch supervisor confirmed"
            />
            <TimelineItem
              time="2m ago"
              color="#94a3b8"
              title="Report received"
              detail={`Filed by ${incident.reporter}`}
              last
            />
          </ol>
        </div>
      </div>

      {/* Actions */}
      <div className="border-t border-white/5 bg-[#0a0e17] p-4">
        <div className="flex items-center gap-2">
          <button className="group relative flex flex-1 items-center justify-center gap-2 overflow-hidden rounded-xl bg-[#FF3B3B] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#FF3B3B]/20 transition hover:bg-[#e02f2f]">
            <Radio className="h-4 w-4" />
            Respond
          </button>
          <button className="flex items-center justify-center gap-2 rounded-xl border border-[#3B82F6]/30 bg-[#3B82F6]/10 px-4 py-3 text-sm font-semibold text-[#3B82F6] transition hover:bg-[#3B82F6]/20">
            <Navigation className="h-4 w-4" />
            Navigate
          </button>
          <button
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 text-slate-300 transition hover:bg-white/5 hover:text-white"
            aria-label="Share"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  )
}

function MetaTile({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
}) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
        <Icon className="h-3 w-3" />
        {label}
      </div>
      <p className="mt-1 text-sm font-medium leading-tight text-white">{value}</p>
    </div>
  )
}

function TimelineItem({
  time,
  title,
  detail,
  color,
  active,
  last,
}: {
  time: string
  title: string
  detail: string
  color: string
  active?: boolean
  last?: boolean
}) {
  return (
    <li className="relative flex gap-3 pb-4">
      {!last && (
        <span
          aria-hidden
          className="absolute left-[7px] top-4 h-full w-px bg-white/10"
        />
      )}
      <span className="relative mt-1.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center">
        <span
          className={cn("h-2 w-2 rounded-full", active && "dot-breath")}
          style={{ backgroundColor: color, color }}
        />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-white">{title}</p>
          <span className="shrink-0 font-mono text-[10px] text-slate-500">{time}</span>
        </div>
        <p className="text-xs text-slate-400">{detail}</p>
      </div>
    </li>
  )
}
