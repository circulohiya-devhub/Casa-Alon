"use client";

import { useEffect, useState } from "react";

const LINKS = [
  { href: "#stay", label: "Rooms" },
  { href: "#amenities", label: "On the property" },
  { href: "#gallery", label: "Gallery" },
  { href: "#location", label: "Getting here" },
];

// Text that rolls up to a copy of itself on hover (styles in globals.css).
function Roll({ children }: { children: string }) {
  return (
    <span className="roll">
      <span>
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
    </span>
  );
}

export default function Nav() {
  const [open, setOpen] = useState(false);
  // See-through with light text while the visitor is at the top of the page
  // looking at the header video; the solid cream bar as soon as they scroll,
  // so its links never run into the header text scrolling underneath.
  const [overVideo, setOverVideo] = useState(true);

  useEffect(() => {
    const update = () => {
      const hero = document.getElementById("top");
      setOverVideo(!!hero && window.scrollY < 24);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // The open phone menu always gets the solid bar behind it.
  const clear = overVideo && !open;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 border-b transition-colors duration-300 ${
        clear
          ? "border-transparent bg-transparent text-foam [text-shadow:0_1px_16px_rgb(18_35_33_/_0.35)]"
          : `border-ink/10 text-ink backdrop-blur ${open ? "bg-foam" : "bg-foam/90"}`
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-4 md:px-8">
        <a href="#top" className="wide text-base font-semibold tracking-tight md:text-lg">
          Casa Alon
        </a>

        <ul className="hidden items-center gap-8 text-[15px] lg:flex">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href}>
                <Roll>{link.label}</Roll>
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <a
            href="#book"
            className="hidden rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-ink sm:inline-block"
          >
            <Roll>Check availability</Roll>
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className={`rounded-full border px-4 py-2 text-sm transition-colors lg:hidden ${
              clear ? "border-foam/50" : "border-ink/25"
            }`}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-ink/10 px-4 pb-6 lg:hidden">
          <ul className="wide mt-2 text-xl font-semibold md:text-2xl">
            {LINKS.map((link) => (
              <li key={link.href} className="border-b border-ink/10">
                <a href={link.href} onClick={() => setOpen(false)} className="block py-4">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href="#book"
            onClick={() => setOpen(false)}
            className="mt-6 inline-block rounded-full bg-gold px-6 py-3 text-sm font-medium text-ink"
          >
            Check availability
          </a>
        </div>
      )}
    </header>
  );
}
