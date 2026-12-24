"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { useFocusTrap } from "@/lib/hooks/use-focus-trap";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import type { Photo } from "@/lib/photos";
import { useScrollLock } from "@/lib/scroll-lock";
import { cn } from "@/lib/utils";

export type Laid = Photo & { id?: string; turn: number; className?: string };

function Large({ photo, close }: { photo: Photo; close: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useFocusTrap(true, box, { onEscape: close });
  useScrollLock(true);
  return (
    <motion.div
      ref={box}
      role="dialog"
      aria-modal="true"
      aria-label={photo.alt}
      tabIndex={-1}
      onClick={close}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[70] flex cursor-zoom-out items-center justify-center bg-[#111110]/85 p-4 outline-none sm:p-10"
    >
      <motion.span initial={{ scale: 0.94 }} animate={{ scale: 1 }} transition={{ type: "spring", duration: 0.45, bounce: 0.15 }} className="block bg-white p-2 sm:p-3">
        <Image src={photo.src} alt={photo.alt} width={photo.w} height={photo.h} sizes="90vw" className="max-h-[78svh] w-auto max-w-full object-contain" style={{ minWidth: photo.w < 700 ? "min(80vw, 34rem)" : undefined }} />
      </motion.span>
      <button ref={ref} type="button" onClick={close} className="absolute right-4 bottom-4 min-h-11 cursor-pointer rounded-xl bg-white px-4 font-medium text-[#161615]">Close</button>
    </motion.div>
  );
}

/** Photographs lying about. A mouse can push them around; pressing one holds it up. */
export function Prints({ photos, className, label }: { photos: Laid[]; className?: string; label: string }) {
  const [held, setHeld] = useState<Photo | null>(null);
  const moved = useRef(false);
  const reduce = useReducedMotion();
  const [mouse, setMouse] = useState(false);
  const [top, setTop] = useState<string | null>(null);

  return (
    <>
      <ul aria-label={label} className={cn("flex flex-wrap items-center justify-center", className)} onPointerEnter={(e) => setMouse(e.pointerType === "mouse")}>
        <AnimatePresence initial={false}>
          {photos.map((p) => {
            const key = p.id ?? p.src;
            return (
              <motion.li
                key={key}
                initial={reduce ? false : { opacity: 0, y: -90, rotate: p.turn * 4, scale: 1.12 }}
                animate={{ opacity: 1, y: 0, rotate: p.turn, scale: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ type: "spring", duration: 0.7, bounce: 0.22 }}
                drag={mouse}
                dragMomentum={!reduce}
                dragTransition={{ power: 0.12, timeConstant: 140 }}
                whileDrag={{ scale: 1.04 }}
                onPointerDown={() => { moved.current = false; setTop(key); }}
                onDragStart={() => { moved.current = true; }}
                onMouseDown={(e) => e.preventDefault()}
                style={{ zIndex: top === key ? 5 : 1 }}
                className={cn("relative -m-1.5 sm:-m-2", p.className)}
              >
                <button
                  type="button"
                  aria-label={`Look closer: ${p.alt}`}
                  onClick={() => { if (!moved.current) setHeld(p); }}
                  className="block w-full cursor-grab bg-white p-1.5 shadow-[0_10px_24px_-8px_rgb(60_25_5/0.45)] active:cursor-grabbing sm:p-2"
                >
                  <Image src={p.src} alt="" width={p.w} height={p.h} draggable={false} sizes="(min-width: 640px) 24rem, 60vw" className="block h-auto w-full" />
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {typeof document === "undefined" ? null : createPortal(<AnimatePresence>{held ? <Large photo={held} close={() => setHeld(null)} /> : null}</AnimatePresence>, document.body)}
    </>
  );
}
