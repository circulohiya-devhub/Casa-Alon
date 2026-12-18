"use client";

import { useEffect } from "react";

// Drives the page's scroll effects:
//  - data-reveal: shown (data-shown) once it scrolls into view
//  - data-parallax: drifts against the scroll inside its parent. A value
//    under 1 is a share of the parent's height, otherwise pixels; negative
//    values drift the other way.
//  - data-scrub: its .scrub-word children brighten one by one as you scroll
//  - data-scale-in: grows from that scale (e.g. 0.85) to full size as it
//    rises from the bottom of the screen to about the middle
//  - data-slide: slides sideways as the page scrolls, by that many pixels
//    per pixel scrolled (negative = to the left)
//  - data-pin: a tall section whose content stays on screen while it
//    scrolls. Gets --p (0 to 1, how far through it the visitor is) and --e
//    (an eased version that reaches 1 when --p reaches the attribute's
//    value, e.g. data-pin="0.5"). With data-hscroll as well, its
//    [data-track] slides sideways instead, and the section is made just
//    tall enough for the track to slide all the way.
//  - data-expand: gets --e, 0 to 1, as it rises from the bottom of the
//    screen to near the top (used to open up photos and colour wipes)
//  - data-active-list: the item closest to the middle of the screen gets
//    data-active
// Does nothing unless <html> has the "motion" class, which the inline script
// in app/layout.tsx adds when JavaScript runs and reduced motion is off.
export default function ScrollMotion() {
  useEffect(() => {
    (window as unknown as { __motionReady?: boolean }).__motionReady = true;
    const root = document.documentElement;
    if (!root.classList.contains("motion")) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-shown", "");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => observer.observe(el));

    const drifting = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    const scaling = Array.from(document.querySelectorAll<HTMLElement>("[data-scale-in]"));
    const sliding = Array.from(document.querySelectorAll<HTMLElement>("[data-slide]"));
    const pins = Array.from(document.querySelectorAll<HTMLElement>("[data-pin]"));
    const expands = Array.from(document.querySelectorAll<HTMLElement>("[data-expand]"));
    const lists = Array.from(document.querySelectorAll<HTMLElement>("[data-active-list]"));
    const tracks = new Map<HTMLElement, { track: HTMLElement; extra: number }>();
    const smooth = (t: number) => t * t * (3 - 2 * t);
    const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

    // Sideways sections: tall enough to slide the whole track across.
    const sizeTracks = () => {
      for (const section of pins) {
        if (!section.hasAttribute("data-hscroll")) continue;
        const track = section.querySelector<HTMLElement>("[data-track]");
        if (!track) continue;
        const extra = Math.max(0, track.scrollWidth - track.clientWidth);
        tracks.set(section, { track, extra });
        section.style.height = `${window.innerHeight + extra}px`;
      }
    };
    sizeTracks();

    const scrubs = Array.from(document.querySelectorAll<HTMLElement>("[data-scrub]")).map((el) => ({
      el,
      words: Array.from(el.querySelectorAll<HTMLElement>(".scrub-word")),
    }));

    let queued = false;
    const update = () => {
      queued = false;
      const vh = window.innerHeight;

      for (const el of drifting) {
        const box = el.parentElement?.getBoundingClientRect();
        if (!box || box.bottom < -200 || box.top > vh + 200) continue;
        // -1 when the parent is leaving at the top, 1 when entering at the bottom.
        const p = (box.top + box.height / 2 - vh / 2) / (vh / 2 + box.height / 2);
        const amount = parseFloat(el.dataset.parallax || "0");
        const px = Math.abs(amount) < 1 ? amount * box.height : amount;
        el.style.transform = `translate3d(0, ${(-p * px).toFixed(1)}px, 0)`;
      }

      for (const el of scaling) {
        const box = el.getBoundingClientRect();
        if (box.bottom < -200 || box.top > vh + 200) continue;
        const from = parseFloat(el.dataset.scaleIn || "0.85");
        const t = Math.min(1, Math.max(0, (vh - box.top) / (vh * 0.6)));
        const eased = 1 - Math.pow(1 - t, 3);
        el.style.transform = `scale(${(from + (1 - from) * eased).toFixed(4)})`;
      }

      for (const el of sliding) {
        const box = el.getBoundingClientRect();
        if (box.bottom < -200 || box.top > vh + 200) continue;
        const speed = parseFloat(el.dataset.slide || "0");
        el.style.transform = `translate3d(${((box.top - vh) * speed).toFixed(1)}px, 0, 0)`;
      }

      for (const section of pins) {
        const box = section.getBoundingClientRect();
        if (box.bottom < -200 || box.top > vh + 200) continue;
        const travel = box.height - vh;
        const p = travel > 0 ? clamp01(-box.top / travel) : box.top <= 0 ? 1 : 0;
        const split = parseFloat(section.dataset.pin || "1") || 1;
        section.style.setProperty("--p", p.toFixed(4));
        section.style.setProperty("--e", smooth(clamp01(p / split)).toFixed(4));
        const t = tracks.get(section);
        if (t) t.track.style.transform = `translate3d(${(-t.extra * p).toFixed(1)}px, 0, 0)`;
      }

      for (const el of expands) {
        const box = el.getBoundingClientRect();
        if (box.bottom < -200 || box.top > vh + 200) continue;
        el.style.setProperty("--e", smooth(clamp01((vh - box.top) / (vh * 0.85))).toFixed(4));
      }

      for (const list of lists) {
        const box = list.getBoundingClientRect();
        if (box.bottom < 0 || box.top > vh) continue;
        let best: Element | null = null, bestDist = Infinity;
        for (const item of Array.from(list.children)) {
          const r = item.getBoundingClientRect();
          const dist = Math.abs(r.top + r.height / 2 - vh * 0.5);
          if (dist < bestDist) { bestDist = dist; best = item; }
        }
        for (const item of Array.from(list.children)) item.toggleAttribute("data-active", item === best);
      }

      for (const { el, words } of scrubs) {
        const box = el.getBoundingClientRect();
        if (box.bottom < 0 || box.top > vh) continue;
        // From the text's top at 85% of the screen down to 30%.
        const progress = Math.min(1, Math.max(0, (vh * 0.85 - box.top) / (vh * 0.55)));
        const lit = progress * words.length;
        words.forEach((word, i) => {
          const t = Math.min(1, Math.max(0, lit - i));
          word.style.opacity = (0.18 + 0.82 * t).toFixed(2);
        });
      }
    };

    const queue = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", queue, { passive: true });
    const onResize = () => {
      sizeTracks();
      queue();
    };
    window.addEventListener("resize", onResize);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return null;
}
