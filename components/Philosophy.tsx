import Image from "next/image";
import { PHOTOS } from "./photos";

// "Alon means wave." With motion allowed, the section holds in place while
// the visitor scrolls (data-pin in ScrollMotion.tsx): the kayak photo starts
// as a framed picture in the middle of the screen and opens out to fill it,
// then the heading and text rise in over it, and the breakfast photo slides
// up into the corner. The styles under "Alon means wave" in globals.css read
// --p and --e; without motion the section shows its finished state.
export default function Philosophy() {
  return (
    <section data-pin="0.5" aria-labelledby="philosophy-heading" className="philo relative bg-sand">
      <div className="sticky top-0 h-[100svh] min-h-[640px] overflow-hidden">
        <div className="philo-photo absolute inset-0 bg-tide">
          <div className="philo-zoom absolute inset-0">
            <Image src={PHOTOS.kayak.src} alt={PHOTOS.kayak.alt} fill sizes="100vw" className="object-cover" />
          </div>
          <div className="philo-shade absolute inset-0 bg-[linear-gradient(to_top,rgb(18_35_33/0.85),rgb(18_35_33/0.35)_55%,rgb(18_35_33/0.15))]" />
        </div>

        <div className="philo-breakfast absolute bottom-[10%] right-[6%] hidden aspect-square w-[20vw] max-w-[300px] overflow-hidden border-[6px] border-sand lg:block">
          <Image src={PHOTOS.breakfast.src} alt={PHOTOS.breakfast.alt} fill sizes="20vw" className="object-cover" />
        </div>

        <div className="philo-text absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-24 text-foam md:px-8 md:pb-20">
          <h2 id="philosophy-heading" className="wide text-balance text-[2.1rem] font-semibold leading-tight tracking-tight md:text-7xl">
            Alon means wave.
          </h2>
          <div className="mt-5 max-w-xl space-y-3 text-[14px] leading-relaxed text-foam/90 md:mt-6 md:space-y-4 md:text-lg">
            <p>
              It comes in, it goes out, and it never asks permission first. We named the house
              after it because that&rsquo;s the only rule here: let the day move the way it
              wants to.
            </p>
            <p>
              Casa Alon isn&rsquo;t a resort with a schedule of activities. It&rsquo;s rooms and
              suites, a kitchen that&rsquo;s always a little warm, a bar that opens when the sun
              gets low, and enough quiet that you can hear yourself think for the first time in a
              while. Work from the coworking nook if you brought your laptop. Don&rsquo;t, if you
              didn&rsquo;t.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
