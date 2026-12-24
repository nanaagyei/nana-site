"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Wifi, WifiOff } from "lucide-react";
import { DemoFrame } from "@/components/demos/demo-frame";
import { EASE_OUT, SPRING_LAYOUT } from "@/lib/ease";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";

const VISIT = [
  { id: "reg", station: "Registration", value: "Patient 14" },
  { id: "bp", station: "Blood pressure", value: "152 / 96" },
  { id: "glu", station: "Glucose", value: "6.1 mmol/L" },
  { id: "body", station: "Body measurements", value: "74 kg, 168 cm" },
] as const;

export function NkwapaDemo() {
  const [online, setOnline] = useState(true);
  const [taken, setTaken] = useState(0);
  const [synced, setSynced] = useState(0);
  const reduce = useReducedMotion();
  const waiting = VISIT.slice(synced, taken);
  const next = VISIT[taken];

  // When the network is there, the outbox empties one record at a time, oldest first.
  useEffect(() => {
    if (!online || synced >= taken) return;
    const id = window.setTimeout(() => setSynced((n) => n + 1), 420);
    return () => window.clearTimeout(id);
  }, [online, synced, taken]);

  const hint = !online
    ? waiting.length
      ? `${waiting.length} ${waiting.length === 1 ? "record is" : "records are"} safe on this laptop.`
      : "The Wi-Fi is down. The patient is still in front of you."
    : waiting.length
      ? "Connected. Sending what was waiting."
      : synced === VISIT.length
        ? "The doctor has the whole visit, and nothing was typed twice."
        : synced
          ? "Saved, and the doctor can see it."
          : "";

  const row = (r: (typeof VISIT)[number]) => (
    <motion.li
      key={r.id}
      layoutId={reduce ? undefined : `nkwapa-${r.id}`}
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ layout: SPRING_LAYOUT, duration: 0.25, ease: EASE_OUT }}
      className="rounded-md border border-line bg-ground px-4 py-3"
    >
      <span className="block text-sm text-ink-soft">{r.station}</span>
      <span className="block text-lg font-medium">{r.value}</span>
    </motion.li>
  );

  return (
    <DemoFrame
      title="The clinic's Wi-Fi drops. The visit doesn't."
      hint={hint}
      note="An illustration with a made-up patient. In Nkwapa, work done offline waits in an outbox on the device and syncs when the network returns."
      controls={
        <div className="flex flex-wrap items-center gap-3">
          {next ? (
            <button type="button" className="btn" onClick={() => setTaken(taken + 1)}>
              Record {next.station.toLowerCase()}
            </button>
          ) : (
            <button type="button" className="btn" onClick={() => { setTaken(0); setSynced(0); setOnline(true); }}>
              Start another visit
            </button>
          )}
          <button type="button" role="switch" aria-checked={online} aria-label="Wi-Fi" onClick={() => setOnline(!online)} className="btn border border-line bg-ground! text-ink!">
            {online ? <Wifi className="size-5" aria-hidden /> : <WifiOff className="size-5" aria-hidden />}
            <span>{online ? "Wi-Fi is on" : "Wi-Fi is off"}</span>
          </button>
        </div>
      }
    >
      <div className="grid min-h-[26rem] gap-x-8 gap-y-8 sm:grid-cols-2">
        <div>
          <p className="border-b-2 pb-3 font-medium transition-colors duration-200" style={{ borderColor: online ? "var(--line)" : "var(--signal)" }}>On this laptop</p>
          <ul className="mt-4 space-y-2">
            <AnimatePresence initial={false}>{waiting.map(row)}</AnimatePresence>
          </ul>
          {waiting.length === 0 ? <p className="mt-4 text-ink-soft">Nothing waiting.</p> : null}
        </div>
        <div>
          <p className="border-b-2 border-line pb-3 font-medium">In the doctor&apos;s chart</p>
          <ul className="mt-4 space-y-2">{VISIT.slice(0, synced).map(row)}</ul>
          {synced === 0 ? <p className="mt-4 text-ink-soft">No records yet.</p> : null}
        </div>
      </div>
    </DemoFrame>
  );
}
