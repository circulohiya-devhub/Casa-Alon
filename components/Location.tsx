import { Words, delay } from "./Split";

const MAP_QUERY = "Barangay San Pedro, Puerto Princesa, Palawan";

export default function Location() {
  return (
    <section id="location" className="mx-auto max-w-7xl px-4 py-24 md:px-8 md:py-32">
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <h2 data-reveal="text" className="wide text-balance text-[1.75rem] font-semibold leading-tight tracking-tight md:text-5xl">
            <Words text="Getting here" />
          </h2>
          <div data-reveal="up" style={delay(200)} className="mt-8 max-w-measure space-y-4 text-base leading-relaxed text-ink/85 md:text-lg">
            <p>
              Casa Alon sits on the coast road outside Puerto Princesa, about twenty minutes from
              the airport and fifteen from the market by bike.
            </p>
            <p>
              We&rsquo;ll arrange an airport pickup for any arrival — just send your flight details
              after you book.
            </p>
          </div>
          <dl data-reveal="up" style={delay(300)} className="mt-10 grid gap-6 border-t border-ink/15 pt-6 text-[14px] sm:grid-cols-2 md:text-[15px]">
            <div>
              <dt className="text-ink/60">Address</dt>
              <dd className="mt-1">
                Sitio Alon, Barangay San Pedro
                <br />
                Puerto Princesa, Palawan
              </dd>
            </div>
            <div>
              <dt className="text-ink/60">Check-in / check-out</dt>
              <dd className="mt-1">2:00 PM / 11:00 AM</dd>
            </div>
          </dl>
        </div>
        {/* Google Maps embed: needs no API key. Change MAP_QUERY to move the pin.
            It opens from the top as it scrolls up (data-expand, "Getting here" in globals.css). */}
        <div data-expand className="map-open relative min-h-[360px] md:col-span-7">
          <iframe
            title="Map of Casa Alon's area in Puerto Princesa"
            src={`https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&z=14&output=embed`}
            className="absolute inset-0 h-full w-full border-0 bg-sand"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>
  );
}
