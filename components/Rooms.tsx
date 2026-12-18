"use client";

import Image from "next/image";
import { ROOMS } from "./rooms-data";
import { Words, delay } from "./Split";

// Opens the chat with a question started, for the guest to add their dates.
function askRate(room: string) {
  const chat = (window as unknown as { CasaAlonChat?: { ask: (text: string) => void } }).CasaAlonChat;
  if (chat) {
    chat.ask(`How much is the ${room} for `);
  } else {
    document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });
  }
}

// The rooms, as a row of cards. With motion allowed, the section holds in
// place while the visitor scrolls and the row slides across the screen
// (data-pin + data-hscroll in ScrollMotion.tsx), with a gold line showing
// how far along it is. Otherwise the row simply scrolls sideways by hand.
export default function Rooms() {
  return (
    <section id="stay" data-pin data-hscroll className="rooms relative">
      <div className="rooms-stage sticky top-0 flex min-h-[100svh] flex-col justify-center pb-10 pt-24 md:pb-12 md:pt-28 [@media(min-width:768px)_and_(max-height:820px)]:pb-6 [@media(min-width:768px)_and_(max-height:820px)]:pt-24">
        <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 md:grid-cols-12 md:px-8">
          <h2 data-reveal="text" className="wide text-balance text-[1.75rem] font-semibold leading-tight tracking-tight md:col-span-6 md:text-6xl [@media(min-width:768px)_and_(max-height:820px)]:text-5xl">
            <Words text="Rooms and suites" />
          </h2>
          <p data-reveal="up" style={delay(200)} className="max-w-measure text-[15px] text-ink/75 md:col-span-5 md:col-start-8 md:self-end md:text-base">
            From a room for two to a three-bedroom unit for eight. Rates depend on your dates
            and how many are staying, so ask Alon, our assistant, for live rates and availability.
          </p>
        </div>

        <ul data-track className="rooms-track mt-8 flex gap-5 px-4 md:mt-10 md:gap-8 md:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          {ROOMS.map((room, i) => (
            // Each card fades in as it comes into view.
            <li
              key={room.name}
              data-reveal="card"
              style={delay(i < 3 ? i * 140 : 0)}
              className="w-[80vw] shrink-0 snap-start sm:w-[56vw] md:w-[38vw] lg:w-[31vw]"
            >
              <div className="relative h-[32vh] min-h-[190px] w-full overflow-hidden bg-sand md:h-[40vh] [@media(min-width:768px)_and_(max-height:820px)]:h-[30vh]">
                <Image
                  src={room.photo.src}
                  alt={room.photo.alt}
                  fill
                  sizes="(min-width: 1024px) 31vw, (min-width: 768px) 38vw, 80vw"
                  className="object-cover"
                />
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-ink/15 pb-3">
                <h3 className="wide text-lg font-semibold tracking-tight md:text-xl">{room.name}</h3>
                <p className="shrink-0 text-[13px] text-ink/70 md:text-sm">Up to {room.maxGuests} guests</p>
              </div>
              <p className="mt-3 max-w-measure text-[14px] leading-relaxed text-ink/80 md:text-[15px]">
                {room.description}
              </p>
              <button
                type="button"
                onClick={() => askRate(room.name)}
                className="mt-4 text-sm font-medium text-tide underline decoration-gold underline-offset-4 transition-colors hover:text-ink"
              >
                Check live rates
              </button>
            </li>
          ))}
        </ul>

        {/* How far along the row the visitor is. */}
        <div aria-hidden="true" className="rooms-progress mx-auto mt-10 [@media(min-width:768px)_and_(max-height:820px)]:mt-6 w-full max-w-7xl px-4 md:px-8">
          <div className="h-px bg-ink/15">
            <div className="h-px origin-left bg-gold [transform:scaleX(var(--p,1))]" />
          </div>
        </div>
      </div>
    </section>
  );
}
