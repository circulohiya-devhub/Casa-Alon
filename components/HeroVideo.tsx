"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { VIDEO_CREDITS } from "./video-credit";

// The header video, loaded so it never slows the page down:
//  - A still frame (the poster) shows right away, like any photo.
//  - The video only starts downloading after the rest of the page has
//    loaded, then fades in over the still once it's actually playing.
//  - Phones in portrait get a smaller, portrait-cropped file.
//  - Browsers that can play AV1 get that file (about a third smaller);
//    the rest get the regular MP4. Each visitor downloads only one.
//  - Skipped for visitors on data saver or a very slow connection, and for
//    those who've asked their device to reduce motion: they see the still.
//  - Pauses when scrolled out of view, and has a pause button.
// Also shows the video credit along the bottom of the header.
// The files are in public/video. To use another clip, replace them with
// files of the same names. The credit is in video-credit.ts.

const PHONE = "(max-width: 767px) and (orientation: portrait)";

type NetworkInfo = { saveData?: boolean; effectiveType?: string };

export default function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = useState(false); // video allowed and loading
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const userPausedRef = useRef(false);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const net = (navigator as Navigator & { connection?: NetworkInfo }).connection;
    if (net?.saveData || net?.effectiveType === "2g" || net?.effectiveType === "slow-2g") return;

    const base = window.matchMedia(PHONE).matches ? "/video/hero-phone" : "/video/hero-desktop";
    const av1 = el.canPlayType('video/mp4; codecs="av01.0.05M.08"') !== "";

    const start = () => {
      el.src = av1 ? `${base}-av1.mp4` : `${base}.mp4`;
      setEnabled(true);
      el.play().catch(() => {
        /* Autoplay blocked (e.g. low-power mode): the still stays. */
      });
    };

    let timer: number | undefined;
    const afterLoad = () => {
      timer = window.setTimeout(start, 300);
    };
    if (document.readyState === "complete") afterLoad();
    else window.addEventListener("load", afterLoad, { once: true });

    // Pause off screen; resume on return unless the visitor paused it.
    const observer = new IntersectionObserver(([entry]) => {
      if (!el.src) return;
      if (entry.isIntersecting && !userPausedRef.current) el.play().catch(() => {});
      else if (!entry.isIntersecting) el.pause();
    });
    observer.observe(el);

    return () => {
      window.removeEventListener("load", afterLoad);
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  const toggle = () => {
    const el = video.current;
    if (!el) return;
    const pause = !el.paused;
    userPausedRef.current = pause;
    setUserPaused(pause);
    if (pause) el.pause();
    else el.play().catch(() => {});
  };

  return (
    <>
      {/* Behind everything else in the header. Unveils from the bottom when
          the page opens, and drifts slightly as the page scrolls. */}
      <div data-reveal="image" style={{ "--d": "150ms" } as CSSProperties} className="absolute inset-0 -z-10">
        <div data-parallax="0.08" className="absolute inset-x-0 -inset-y-[10%]">
          <picture>
            <source media={PHONE} srcSet="/video/hero-poster-phone.jpg" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/video/hero-poster.jpg"
              alt="Aerial view of a small island in turquoise water off El Nido, Palawan"
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </picture>
          <video
            ref={video}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            onPlaying={() => setPlaying(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              playing ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
        {/* Darkens the top, and the band behind the headline and buttons,
            so the light text stays readable. */}
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(18_35_33/0.45)_0%,rgb(18_35_33/0.08)_30%,rgb(18_35_33/0.55)_72%,rgb(18_35_33/0.2)_100%)]" />
        {/* On phones the text covers more of the video, so shade more of it. */}
        <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-ink/50 to-transparent md:hidden" />
        {/* Mist: the bottom of the video blurs and dissolves into the cream
            page below through a soft, billowing bank of cloud. */}
        <div className="absolute inset-x-0 bottom-0 h-24 backdrop-blur-md [-webkit-mask-image:linear-gradient(to_bottom,transparent,black_70%)] [mask-image:linear-gradient(to_bottom,transparent,black_70%)] md:h-32" />
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 200"
          preserveAspectRatio="none"
          className="hero-mist absolute -left-[5%] bottom-0 h-32 w-[110%] md:h-44"
        >
          <defs>
            <filter id="hero-mist-blur" x="-10%" y="-60%" width="120%" height="220%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
            <linearGradient id="hero-mist-fade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0.35" stopColor="#faf6ee" stopOpacity="0" />
              <stop offset="0.8" stopColor="#faf6ee" stopOpacity="0.9" />
              <stop offset="1" stopColor="#faf6ee" />
            </linearGradient>
          </defs>
          <g fill="#faf6ee" filter="url(#hero-mist-blur)">
            <g className="hero-mist-back" opacity="0.5">
              <ellipse cx="90" cy="118" rx="230" ry="52" />
              <ellipse cx="470" cy="104" rx="280" ry="62" />
              <ellipse cx="860" cy="122" rx="250" ry="48" />
              <ellipse cx="1230" cy="108" rx="300" ry="58" />
              <ellipse cx="1560" cy="120" rx="240" ry="50" />
            </g>
            <g className="hero-mist-front" opacity="0.85">
              <ellipse cx="-40" cy="160" rx="260" ry="52" />
              <ellipse cx="330" cy="150" rx="250" ry="50" />
              <ellipse cx="690" cy="164" rx="300" ry="50" />
              <ellipse cx="1050" cy="146" rx="260" ry="54" />
              <ellipse cx="1420" cy="160" rx="290" ry="50" />
            </g>
            <rect x="-200" y="172" width="1840" height="120" />
          </g>
          <rect width="1440" height="200" fill="url(#hero-mist-fade)" />
        </svg>
      </div>

      {/* Bottom bar, in the mist: pause button and the video credit. */}
      <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-7xl items-center gap-3 pb-7 pl-4 pr-20 text-[13px] text-ink/75 md:text-sm [text-shadow:none] md:px-8 md:pb-6">
        {enabled && (
          <button
            type="button"
            onClick={toggle}
            aria-label={userPaused ? "Play the header video" : "Pause the header video"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/25 transition-colors hover:bg-ink hover:text-foam"
          >
            {userPaused ? (
              <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M3 1.5v11l9.5-5.5z" fill="currentColor" />
              </svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true">
                <rect x="2.5" y="1.5" width="3" height="11" rx="0.5" fill="currentColor" />
                <rect x="8.5" y="1.5" width="3" height="11" rx="0.5" fill="currentColor" />
              </svg>
            )}
          </button>
        )}
        <span>
          Palawan. {VIDEO_CREDITS.length > 1 ? "Videos" : "Video"} by{" "}
          {VIDEO_CREDITS.map((c, i) => (
            <span key={c.name}>
              {i > 0 ? " and " : null}
              {c.url ? (
                <a
                  href={c.url}
                  target="_blank"
                  rel="noopener"
                  className="underline decoration-ink/30 underline-offset-4 transition-colors hover:text-ink hover:decoration-gold"
                >
                  {c.name}
                </a>
              ) : (
                c.name
              )}
            </span>
          ))}
        </span>
      </div>
    </>
  );
}
