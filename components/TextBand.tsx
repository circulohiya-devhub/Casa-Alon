// Two rows of large type that slide in opposite directions as the page
// scrolls (data-slide, handled in ScrollMotion.tsx), between the "Alon means
// wave" section and the amenities. The words are what's on the property,
// separated by a small wave: "alon" is Filipino for wave.
const ROW_ONE = ["Saltwater pool", "Kayaks on the beach", "Low Tide Bar", "All-day breakfast"];
const ROW_TWO = ["Rooms for two to eight", "Bikes into town", "A coworking nook", "Twenty minutes from the airport"];

function Wave() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 20" className="mx-[0.35em] inline-block h-[0.38em] w-auto shrink-0 text-gold">
      <path d="M2 12 Q8 2 14 10 T26 10 T38 10 T46 8" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function Row({ items, className }: { items: string[]; className: string }) {
  // Repeated so the row always runs past both edges of the screen.
  const run = [...items, ...items, ...items];
  return (
    <p className={`flex items-center whitespace-nowrap ${className}`}>
      {run.map((item, i) => (
        <span key={i} className="flex items-center">
          {item}
          <Wave />
        </span>
      ))}
    </p>
  );
}

export default function TextBand() {
  return (
    <section data-band aria-label="On the property" className="overflow-hidden border-y border-ink/10 bg-foam py-16 md:py-24">
      <div data-slide="-0.35" className="-ml-[120%]">
        <Row items={ROW_ONE} className="wide text-[2.4rem] font-semibold tracking-tight text-ink md:text-8xl" />
      </div>
      <div data-slide="0.35" className="-ml-[20%] mt-4 md:mt-6">
        <Row items={ROW_TWO} className="font-serif text-[2rem] italic text-tide md:text-7xl" />
      </div>
    </section>
  );
}
