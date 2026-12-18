import { Words, delay } from "./Split";

// Placeholder quotes from the original design. Replace them with real guest
// reviews (with the guests' permission) before the site goes live.
const QUOTES = [
  {
    quote:
      "We came for three nights and stayed for six. Nobody at the front desk even blinked when we changed the dates twice.",
    name: "Mika R.",
  },
  {
    quote:
      "The Penthouse Suite balcony at 6am is worth the whole trip by itself. Bring coffee out there before anyone wakes up.",
    name: "Theo & Pax",
  },
];

export default function Testimonials() {
  return (
    <section className="bg-sand">
      <div className="mx-auto max-w-7xl px-4 py-24 md:px-8 md:py-32">
        <h2 data-reveal="text" className="wide text-balance text-[1.75rem] font-semibold leading-tight tracking-tight md:text-5xl">
          <Words text="From our guests" />
        </h2>
        <div className="mt-14 grid gap-14 md:grid-cols-2 md:gap-16">
          {QUOTES.map((q, i) => (
            <figure key={q.name} data-reveal="up" style={delay(i * 150)} className="border-t border-ink/20 pt-8">
              {/* Words light up one by one as the quote scrolls up the screen (ScrollMotion.tsx). */}
              <blockquote data-scrub className="max-w-measure font-serif text-xl leading-snug md:text-3xl">
                {`\u201c${q.quote}\u201d`.split(" ").map((word, w, all) => (
                  <span key={w}>
                    <span className="scrub-word">{word}</span>
                    {w < all.length - 1 ? " " : null}
                  </span>
                ))}
              </blockquote>
              <figcaption className="mt-5 text-[13px] text-ink/70 md:mt-6 md:text-sm">{q.name}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
