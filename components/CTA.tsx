"use client";

import { Words, delay } from "./Split";

function openChat() {
  const chat = (window as unknown as { CasaAlonChat?: { open: () => void } }).CasaAlonChat;
  chat?.open();
}

// "Book direct." As the section comes up, a teal circle floods up from the
// bottom of it to fill the whole section, and the text appears over it
// (data-expand in ScrollMotion.tsx, styles under "Book direct" in
// globals.css). Without motion it's simply teal.
export default function CTA() {
  return (
    <section id="book" data-expand className="cta relative isolate overflow-hidden bg-sand text-foam">
      <div aria-hidden="true" className="cta-wipe absolute inset-0 -z-10 bg-tide" />
      <div className="cta-content mx-auto max-w-7xl px-4 py-28 md:px-8 md:py-40">
        <h2 data-reveal="text" className="wide max-w-4xl text-balance text-[2rem] font-semibold leading-[1.05] tracking-tight md:text-7xl">
          <Words text="Book direct, pay less than the OTAs." />
        </h2>
        <div className="mt-10 grid gap-10 md:grid-cols-12">
          <p data-reveal="up" style={delay(250)} className="max-w-measure text-base leading-relaxed text-foam/85 md:col-span-6 md:text-lg">
            Email or call us directly and we&rsquo;ll hold the room ourselves — no commission, no
            markup. Or ask Alon, our assistant, to check live rates and place a room on hold for you.
          </p>
          <div data-reveal="up" style={delay(400)} className="flex flex-wrap content-start gap-3 md:col-span-5 md:col-start-8">
            <a
              href="mailto:stay@casaalon.com"
              className="rounded-full bg-foam px-6 py-3 text-sm font-medium text-tide transition-colors hover:bg-gold hover:text-ink"
            >
              stay@casaalon.com
            </a>
            <a
              href="tel:+639000000000"
              className="rounded-full border border-foam/40 px-6 py-3 text-sm text-foam transition-colors hover:border-foam"
            >
              +63 900 000 0000
            </a>
            <button
              type="button"
              onClick={openChat}
              className="rounded-full bg-gold px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-foam"
            >
              Ask Alon
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
