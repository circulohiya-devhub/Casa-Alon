import Image from "next/image";
import { PHOTOS } from "./photos";
import { Words, delay } from "./Split";

// "Around the house." The beach photo spans the full width of the screen:
// as it scrolls up, it opens out from a framed picture to edge to edge
// (data-expand in ScrollMotion.tsx, styles under "Around the house" in
// globals.css). The sunrise photo follows, growing as it comes up.
export default function Gallery() {
  return (
    <section id="gallery" className="py-24 md:py-32">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 md:grid-cols-12 md:px-8">
        <h2 data-reveal="text" className="wide text-balance text-[1.75rem] font-semibold leading-tight tracking-tight md:col-span-6 md:text-6xl">
          <Words text="Around the house" />
        </h2>
        <p data-reveal="up" style={delay(200)} className="max-w-measure text-[15px] text-ink/75 md:col-span-5 md:col-start-8 md:self-end md:text-base">
          Palawan&rsquo;s coast is the reason to come: turquoise water, long empty beaches, and
          mornings worth getting up for.
        </p>
      </div>

      <figure className="mt-14">
        <div data-expand className="gallery-open relative h-[62vh] min-h-[360px] w-full overflow-hidden bg-sand md:h-[80vh]">
          <div className="gallery-zoom absolute inset-0">
            <Image src={PHOTOS.coast.src} alt={PHOTOS.coast.alt} fill sizes="100vw" className="object-cover" />
          </div>
        </div>
        <figcaption className="mx-auto mt-3 max-w-7xl px-4 text-[13px] text-ink/70 md:px-8 md:text-sm">
          Alimanguan Beach, San Vicente, Palawan
        </figcaption>
      </figure>

      <div className="mx-auto mt-16 grid max-w-7xl gap-6 px-4 md:grid-cols-12 md:px-8">
        <figure className="md:col-span-6 md:col-start-4">
          <div data-scale-in="0.8" className="relative aspect-[3/4] w-full origin-bottom overflow-hidden bg-sand">
            <div data-parallax="0.07" className="absolute inset-x-0 -inset-y-[8%]">
              <Image
                src={PHOTOS.sunrise.src}
                alt={PHOTOS.sunrise.alt}
                fill
                sizes="(min-width: 768px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
          <figcaption data-reveal="up" className="mt-3 text-[13px] text-ink/70 md:text-sm">Sunrise in El Nido, Palawan</figcaption>
        </figure>
      </div>
    </section>
  );
}
