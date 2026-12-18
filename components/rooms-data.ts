import { PHOTOS, type Photo } from "./photos";

// The room types bookable in StayGrid (Hotelogix), so the page uses the same
// names the chat assistant quotes. Guest limits are each room's maximum in the
// StayGrid tariff. Rates are live and vary by date, guests and rate plan, so
// they aren't printed: each room's button asks the chat assistant instead.
//
// Descriptions are placeholder copy, kept to what the hotel information says
// (bed setups, accessible and connecting Deluxe Rooms); replace them with the
// property's real room details. Photos are placeholders too (photos.ts).
//
// Left out: "Regular Garage", a parking item in StayGrid rather than a room.

export type Room = {
  name: string;
  maxGuests: number;
  description: string;
  photo: Photo;
};

export const ROOMS: Room[] = [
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
