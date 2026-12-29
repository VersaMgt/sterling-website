"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { site } from "@/content/site";

const { contact, email } = site;

/** Opens the visitor's own email app with their address filled in. Nothing is sent from here. */
function openEmail(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const address = String(new FormData(event.currentTarget).get("email")).trim();
  const subject = encodeURIComponent(contact.mail.subject);
  const body = encodeURIComponent(`${contact.mail.body} ${address}\n\n`);
  window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
}

export function ContactForm() {
  return (
    <form onSubmit={openEmail} className="flex w-full flex-col items-center">
      <input
        type="email"
        name="email"
        required
        autoComplete="email"
        aria-label={contact.field}
        placeholder={contact.field}
        className="h-12.5 w-full max-w-[calc(513*var(--u))] rounded-sm border border-soft-mint bg-white/40 px-5 text-base text-midnight transition-colors duration-250 ease-out-soft placeholder:text-slate-grey hover:border-mint focus:border-emerald focus:bg-white desktop:h-[calc(47*var(--u))] desktop:px-[calc(23*var(--u))] desktop:pointer-fine:text-[max(14px,calc(14.2*var(--u)))]"
      />
      <Button type="submit" tone="light" className="mt-5 desktop:mt-[calc(29*var(--u))]">
        {contact.action}
      </Button>
    </form>
  );
}
