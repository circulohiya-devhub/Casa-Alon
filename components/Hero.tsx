import HeroVideo from "./HeroVideo";
import { Letters, Words, delay } from "./Split";

// The header: the video fills the whole screen, and the top bar, name,
// headline and buttons all sit on top of it.
export default function Hero() {
  return (
    <section
      id="top"
      className="relative isolate flex min-h-[600px] flex-col justify-end overflow-hidden md:justify-between bg-tide text-foam [text-shadow:0_1px_28px_rgb(18_35_33_/_0.45)] [min-height:max(600px,100svh)]"
    >
      <HeroVideo />

      {/* The name, set edge to edge. Its letters rise in one after another
          when the page opens. */}
      {/* On phones the name sits just above the headline, low on the video.
          On wider screens it's at the top; the top padding leaves room for
          the top bar (about 4.6rem tall). */}
      <div className="wordmark-box px-3 md:px-6 md:pt-[7.1rem]">
        <h1
          aria-label="Casa Alon"
          data-reveal="text"
          className="wordmark wide select-none whitespace-nowrap text-center font-semibold uppercase leading-[0.8] tracking-[-0.02em]"
        >
          <Letters text="Casa Alon" />
        </h1>
      </div>

      {/* Bottom padding keeps the text above the mist (HeroVideo.tsx). */}
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 pb-28 pt-6 md:grid-cols-12 md:px-8 md:pb-36 md:pt-16">
        <p
          data-reveal="text"
          className="wide text-balance text-[1.6rem] font-semibold leading-[1.08] tracking-tight md:col-span-6 md:self-end md:text-5xl"
        >
          <Words text="Come in like the tide. Leave when you’re ready." delay={350} />
        </p>
        <div className="md:col-span-5 md:col-start-8 md:self-end">
          <p data-reveal="up" style={delay(600)} className="max-w-measure text-base leading-relaxed text-foam/90 md:text-lg">
            Casa Alon is a boutique hotel on Palawan&rsquo;s coast, built around the idea
            that you&rsquo;re only here once — so there&rsquo;s no itinerary, no rush, and
            nowhere you have to be.
          </p>
          <div data-reveal="up" style={delay(750)} className="mt-8 flex flex-wrap gap-3">
            <a
              href="#book"
              className="rounded-full bg-gold px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-foam"
            >
              Check availability
            </a>
            <a
              href="#stay"
              className="rounded-full border border-foam/60 px-6 py-3 text-sm transition-colors hover:bg-foam hover:text-ink"
            >
              See the rooms
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
