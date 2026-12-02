"use client";

import Image from "next/image";
import { PHOTOS, type Photo } from "./photos";

// The room types bookable in StayGrid (Hotelogix), so the page uses the same
// names the chat assistant quotes. Guest limits are each room's maximum in the
// StayGrid tariff. Rates are live and vary by date, guests and rate plan, so
// they aren't printed here: the button asks the chat assistant instead.
//
// Descriptions are placeholder copy, kept to what the hotel information says
// (bed setups, accessible and connecting Deluxe Rooms); replace them with the
// property's real room details. Photos are placeholders too (photos.ts).
//
// Left out: "Regular Garage", a parking item in StayGrid rather than a room.

type Room = {
  name: string;
  maxGuests: number;
  description: string;
  photo: Photo;
};

const ROOMS: Room[] = [
  {
    name: "Deluxe Room",
    maxGuests: 3,
    description:
      "Our classic room, with one king bed or two twin beds (tell us which when you book). Accessible Deluxe Rooms on the ground floor and connecting pairs are available on request.",
    photo: PHOTOS.deluxeRoom,
  },
  {
    name: "One Bedroom",
    maxGuests: 4,
    description:
      "A separate bedroom plus a living area to spread out in. Room for a couple who like space, or a small family.",
    photo: PHOTOS.oneBedroom,
  },
  {
    name: "Two Bedroom",
    maxGuests: 6,
    description:
      "Two bedrooms under one door, so families and friends travelling together can share a stay without sharing a room.",
    photo: PHOTOS.twoBedroom,
  },
  {
    name: "Three Bedroom",
    maxGuests: 8,
    description:
      "Our largest unit, with three bedrooms and room for the whole group to gather in between days out.",
    photo: PHOTOS.threeBedroom,
  },
  {
    name: "Penthouse Suite",
    maxGuests: 6,
    description:
      "Our top-floor suite, for the trip that calls for a little more: more space, more light, and a view to come home to.",
    photo: PHOTOS.penthouseSuite,
  },
];

function askRate(room: string) {
  const chat = (window as unknown as { CasaAlonChat?: { ask: (text: string) => void } }).CasaAlonChat;
  if (chat) {
    chat.ask(`How much is the ${room} for `);
  } else {
    document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });
  }
}

export default function Rooms() {
  return (
    <section id="stay" className="bg-foam px-6 py-24 md:px-10">
      <div className="mx-auto max-w-6xl">
        <h2 className="max-w-measure font-display text-4xl text-ink md:text-5xl">
          Rooms and suites
        </h2>
        <p className="mt-4 max-w-measure text-ink/70">
          From a room for two to a three-bedroom unit for eight. Rates depend on
          your dates and how many are staying, so ask Alon, our assistant, for
          live rates and availability.
        </p>

        <div className="mt-16 space-y-16">
          {ROOMS.map((room, i) => (
            <div
              key={room.name}
              className={`grid items-center gap-8 md:grid-cols-2 md:gap-16 ${
                i % 2 === 1 ? "md:[&>*:first-child]:order-2" : ""
              }`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm bg-sand">
                <Image
                  src={room.photo.src}
                  alt={room.photo.alt}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="font-display text-2xl text-tide md:text-3xl">{room.name}</h3>
                <p className="mt-2 text-sm text-ink/60">Up to {room.maxGuests} guests</p>
                <p className="mt-4 max-w-measure text-ink/80">{room.description}</p>
                <button
                  type="button"
                  onClick={() => askRate(room.name)}
                  className="mt-6 rounded-full border border-tide/30 px-5 py-2 text-sm text-tide transition-colors hover:border-tide hover:bg-tide hover:text-foam"
                >
                  Check live rates
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
