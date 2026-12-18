import { PHOTOS } from "./photos";
import { VIDEO_CREDITS } from "./video-credit";

// One credit per photographer, linking to their photos on Unsplash.
const CREDITS = Object.values(PHOTOS).reduce<{ credit: string; page: string }[]>(
  (list, photo) =>
    list.some((c) => c.credit === photo.credit) ? list : [...list, { credit: photo.credit, page: photo.page }],
  [],
);

const EXPLORE = [
  { href: "#stay", label: "Rooms" },
  { href: "#amenities", label: "On the property" },
  { href: "#gallery", label: "Gallery" },
  { href: "#location", label: "Getting here" },
];

export default function Footer() {
  return (
    <footer className="bg-ink text-foam">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-20 md:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="wide text-xl font-semibold tracking-tight md:text-2xl">Casa Alon</p>
            <p className="mt-3 text-[15px] text-foam/70 md:text-base">Puerto Princesa, Palawan, Philippines</p>
          </div>
          <nav aria-label="Footer" className="md:col-span-2 md:col-start-6">
            <h2 className="text-sm text-foam/60">Explore</h2>
            <ul className="mt-4 space-y-2">
              {EXPLORE.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="hover:underline hover:underline-offset-4">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="md:col-span-3">
            <h2 className="text-sm text-foam/60">Contact</h2>
            <ul className="mt-4 space-y-2">
              <li>
                <a href="mailto:stay@casaalon.com" className="hover:underline hover:underline-offset-4">
                  stay@casaalon.com
                </a>
              </li>
              <li>
                <a href="tel:+639000000000" className="hover:underline hover:underline-offset-4">
                  +63 900 000 0000
                </a>
              </li>
            </ul>
          </div>
          <div className="md:col-span-2">
            <h2 className="text-sm text-foam/60">Your data</h2>
            <ul className="mt-4 space-y-2">
              <li>
                <a href="/privacy" className="hover:underline hover:underline-offset-4">
                  Privacy notice
                </a>
              </li>
              <li>
                <a href="/data-deletion" className="hover:underline hover:underline-offset-4">
                  Delete your data
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-foam/15 pt-6 text-xs leading-relaxed text-foam/55 md:flex-row md:justify-between">
          <span className="shrink-0">&copy; {new Date().getFullYear()} Casa Alon</span>
          <p className="md:max-w-3xl md:text-right">
            Photos from Unsplash by{" "}
            {CREDITS.map((c, i) => (
              <span key={c.credit}>
                <a href={c.page} className="underline underline-offset-2 hover:text-foam" target="_blank" rel="noopener">
                  {c.credit}
                </a>
                {i < CREDITS.length - 2 ? ", " : i === CREDITS.length - 2 ? " and " : "."}
              </span>
            ))}{" "}
            Header {VIDEO_CREDITS.length > 1 ? "videos" : "video"} by{" "}
            {VIDEO_CREDITS.map((c, i) => (
              <span key={c.name}>
                {i > 0 ? " and " : null}
                {c.url ? (
                  <a href={c.url} className="underline underline-offset-2 hover:text-foam" target="_blank" rel="noopener">
                    {c.name}
                  </a>
                ) : (
                  c.name
                )}
              </span>
            ))}
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
