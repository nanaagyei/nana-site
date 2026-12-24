"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { SendButton } from "@/components/motion/send-button";
import { CONTACT_EVENT, openContact } from "@/lib/contact-event";
import { cn } from "@/lib/utils";

type FormState = "idle" | "submitting" | "success" | "error";

const RATE_LIMIT_KEY = "contact_submissions";
const MAX_SUBMISSIONS = 3;
const WINDOW_MS = 60_000;

function isClientRateLimited(): boolean {
  try {
    const raw = sessionStorage.getItem(RATE_LIMIT_KEY);
    const entries: number[] = raw ? JSON.parse(raw) : [];
    const now = Date.now();
    const recent = entries.filter((t) => now - t < WINDOW_MS);

    if (recent.length >= MAX_SUBMISSIONS) return true;

    recent.push(now);
    sessionStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(recent));
    return false;
  } catch {
    return false;
  }
}

function getErrorMessage(context: "network" | "api" | "validation", detail?: string): string {
  switch (context) {
    case "network":
      return "Unable to reach the server. Check your internet connection and try again.";
    case "api":
      return detail ?? "Your message couldn't be delivered right now. Please try again in a moment.";
    case "validation":
      return detail ?? "Please check your input and try again.";
  }
}

// Web3Forms access keys are designed to be public (embedded in HTML forms)
const WEB3FORMS_KEY = "e20154dc-c1ee-46f0-a0eb-dde0dd9135c0";

export function ContactOpener() {
  return (
    <button
      type="button"
      onClick={openContact}
      className="btn"
    >
      Send a message
    </button>
  );
}

export function ContactBubble() {
  // The homepage already offers contact in the menu, the hero and the last section.
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [formState, setFormState] = useState<FormState>("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // The home page opens with its own contact button, so the corner one waits.
  const [atTop, setAtTop] = useState(true);
  const tucked = usePathname() === "/" && atTop && !isOpen;
  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 160);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Clear any pending timeout on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Focus name input when panel opens
  useEffect(() => {
    if (isOpen) {
      // Small delay to allow the panel animation to start
      const id = setTimeout(() => nameInputRef.current?.focus(), 350);
      return () => clearTimeout(id);
    }
  }, [isOpen]);

  useEffect(() => {
    const open = () => setIsOpen(true);
    window.addEventListener(CONTACT_EVENT, open);
    return () => window.removeEventListener(CONTACT_EVENT, open);
  }, []);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      close();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  /** Closes and hands focus back, which needs the button on screen first. */
  function close() {
    flushSync(() => setIsOpen(false));
    buttonRef.current?.focus();
  }

  const setTimedState = useCallback(
    (state: FormState, message: string, duration: number, then?: () => void) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setFormState(state);
      setStatusMessage(message);
      timerRef.current = setTimeout(() => {
        setFormState("idle");
        setStatusMessage("");
        then?.();
      }, duration);
    },
    []
  );

  /** Checks and sends the form. Resolves to whether the message went out. */
  async function submit(): Promise<boolean> {
    const form = formRef.current;
    if (!form) return false;

    // Honeypot — silently succeed for bots
    const botcheck = (form.elements.namedItem("botcheck") as HTMLInputElement).checked;
    if (botcheck) {
      setTimedState("success", "Message sent!", 3000);
      return true;
    }

    const name = (form.elements.namedItem("name") as HTMLInputElement).value.trim();
    const email = (form.elements.namedItem("email") as HTMLInputElement).value.trim();
    const message = (form.elements.namedItem("message") as HTMLTextAreaElement).value.trim();

    // Validation
    if (!name || !email || !message) {
      const missing = [!name && "name", !email && "email", !message && "message"].filter((m) => m !== false);
      const list = new Intl.ListFormat("en").format(missing);
      setTimedState(
        "error",
        getErrorMessage("validation", `Please enter your ${list}.`),
        4000
      );
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setTimedState(
        "error",
        getErrorMessage("validation", "That email address doesn't look right. Please check it."),
        4000
      );
      return false;
    }

    if (message.length < 10) {
      setTimedState(
        "error",
        getErrorMessage("validation", "Please write a bit more so I have some context."),
        4000
      );
      return false;
    }

    // Rate limiting
    if (isClientRateLimited()) {
      setTimedState(
        "error",
        "You've sent a few messages already. Please wait a minute before sending another.",
        5000
      );
      return false;
    }

    setFormState("submitting");
    setStatusMessage("");

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          name,
          email,
          message,
          subject: `New message from ${name} via princeagyeituffour.com`,
          from_name: "Portfolio Contact",
          replyto: email,
        }),
      });

      if (!res.ok) {
        setTimedState("error", getErrorMessage("api"), 5000);
        return false;
      }

      const result = await res.json();

      if (result.success) {
        formRef.current?.reset();
        setTimedState("success", "Message sent! I'll get back to you soon.", 3000, () => {
          setIsOpen(false);
        });
        return true;
      } else {
        setTimedState("error", getErrorMessage("api"), 5000);
      }
    } catch {
      setTimedState("error", getErrorMessage("network"), 5000);
    }
    return false;
  }

  const busy = formState === "submitting";
  const blank =
    "min-w-0 rounded-none border-0 border-b border-ground/45 bg-transparent px-0.5 py-1 text-ground outline-none transition-colors duration-200 placeholder:text-ground/65 focus:border-signal disabled:opacity-60";

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-40 bg-[#0b0a09]/35 transition-opacity duration-300",
          !isOpen && "pointer-events-none opacity-0",
        )}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />

      {/* The button and the note share a corner and a colour, so opening one looks like the other growing. */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(true)}
        className={cn("note-button max-sm:hidden fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6", (tucked || isOpen || pathname === "/") && "invisible opacity-0")}
        aria-expanded={isOpen}
        aria-controls="contact-panel"
      >
        Write to me
      </button>

      <div
        id="contact-panel"
        role="dialog"
        aria-label="Write to me"
        inert={!isOpen}
        data-open={isOpen || undefined}
        className="note fixed right-4 bottom-4 z-50 w-[calc(100vw-2rem)] max-w-[25rem] rounded-md bg-ink text-ground sm:right-6 sm:bottom-6"
      >
        <form ref={formRef} onSubmit={(e) => e.preventDefault()} className="p-6 text-lg leading-loose" noValidate>
          <button
            type="button"
            onClick={close}
            className="absolute top-3 right-3 flex size-11 items-center justify-center text-ground/75 hover:text-ground"
            aria-label="Close"
          >
            <X className="size-5" aria-hidden />
          </button>

          {/* Honeypot: invisible to real visitors */}
          <div className="absolute left-[-9999px] opacity-0" aria-hidden="true">
            <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="flex items-baseline gap-2 pr-10">
            <label htmlFor="contact-name" className="shrink-0">
              Hi Nana, I&apos;m
            </label>
            <input
              ref={nameInputRef}
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              maxLength={100}
              placeholder="your name"
              disabled={busy}
              className={cn(blank, "w-full")}
            />
          </div>
          <label htmlFor="contact-message" className="sr-only">
            Message
          </label>
          <textarea
            id="contact-message"
            name="message"
            required
            maxLength={2000}
            rows={4}
            placeholder="and I'm working on…"
            disabled={busy}
            className={cn(blank, "mt-2 block w-full resize-none leading-relaxed")}
          />
          <div className="mt-2 flex items-baseline gap-2">
            <label htmlFor="contact-email" className="shrink-0">
              Reply to
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="your email"
              disabled={busy}
              className={cn(blank, "w-full")}
            />
          </div>

          {statusMessage ? (
            <p role={formState === "error" ? "alert" : "status"} className={cn("mt-4 text-base leading-snug", formState === "error" && "error-shake")}>
              {statusMessage}
            </p>
          ) : null}

          {/* A submit button, so Enter in a field presses it too. */}
          <SendButton
            type="submit"
            labels={{ send: "Send it", sending: "Sending", sent: "Sent" }}
            onSend={async () => {
              if (!(await submit())) throw new Error("not sent");
            }}
            className="mt-5 h-12 w-full justify-center rounded-md border-0 bg-signal text-lg font-medium text-on-signal hover:bg-signal"
          />
        </form>
      </div>
    </>
  );
}
