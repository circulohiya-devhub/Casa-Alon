import Image from "next/image";
import { PHOTOS } from "./photos";
import { Words } from "./Split";

const AMENITIES = [
  { name: "Saltwater pool", note: "Unheated, unchlorinated, open from sunrise." },
  { name: "Beach access & kayaks", note: "Two kayaks, free to take out whenever." },
  { name: "Low Tide Bar", note: "Opens at 5, closes when the last guest leaves." },
  { name: "Coworking nook", note: "Fast wifi and a proper desk, for the one day you have to work." },
  { name: "All-day breakfast", note: "Local, simple, included." },
  { name: "Bikes into town", note: "Fifteen minutes to the market, free to borrow." },
];

// The pool photo and heading stay put on wider screens while the list
// scrolls past; the item in the middle of the screen lights up, with a gold
// marker (data-active-list in ScrollMotion.tsx, styles under "On the
// property" in globals.css). Without motion, every item shows in full.
export default function Amenities() {
  return (
    <section id="amenities" className="bg-tide text-foam">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-24 md:grid-cols-12 md:px-8 md:py-32">
        <div className="md:sticky md:top-24 md:col-span-5 md:self-start">
          <h2 data-reveal="text" className="wide text-balance text-[1.75rem] font-semibold leading-tight tracking-tight md:text-5xl">
            <Words text="On the property" />
          </h2>
          <figure className="mt-10">
            <div data-scale-in="0.88" className="relative aspect-[4/5] w-full origin-top overflow-hidden bg-ink md:aspect-[4/4.4]">
              <div data-parallax="0.06" className="absolute inset-x-0 -inset-y-[8%]">
                <Image
                  src={PHOTOS.pool.src}
                  alt={PHOTOS.pool.alt}
                  fill
                  sizes="(min-width: 768px) 40vw, 100vw"
                  className="object-cover"
                />
              </div>
            </div>
          </figure>
        </div>

        <ul data-active-list className="amenity-list md:col-span-6 md:col-start-7 md:pt-[22vh] md:pb-[30vh]">
          {AMENITIES.map((item) => (
            <li key={item.name} className="amenity border-t border-foam/20 py-8 last:border-b md:py-12">
              <h3 className="wide flex items-center text-xl font-semibold tracking-tight md:text-4xl">
                <span aria-hidden="true" className="amenity-mark mr-3 inline-block h-[3px] w-7 md:mr-4 md:w-10 shrink-0 bg-gold" />
                {item.name}
              </h3>
              <p className="mt-2 max-w-md text-[14px] text-foam/75 md:mt-3 md:text-lg">{item.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
