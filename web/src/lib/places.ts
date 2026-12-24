import type { Terrain } from "./terrain";

export const statuses = [
  { id: "dreaming", label: "Dreaming", meaning: "We like the idea. Nothing is agreed, and it may never happen." },
  { id: "scouting", label: "Scouting", meaning: "We’re visiting, asking locals and looking at buildings." },
  { id: "building", label: "Building", meaning: "There’s a real address, and there’s paint on our clothes." },
  { id: "open", label: "Open", meaning: "Beds, breakfast and people. Only now will you see a book button." },
] as const;
export type Status = (typeof statuses)[number]["id"];

export interface Place {
  slug: string;
  name: string;
  region: string;
  status: Status;
  terrain: Terrain;
  summary: string;
  story: string[];
  amenities: string[];
  experiences: string[];
  gettingThere: string;
  /** Only allowed when status is "open". The build fails otherwise. */
  bookingUrl?: string;
  /** A made-up example. Hidden from lists, search engines and the sitemap. */
  specimen?: boolean;
}

/**
 * Add real places here, newest first. Publish only what is true today:
 * a planned place must never read like an operating hostel.
 */
const real: Place[] = [];

const specimen: Place = {
  slug: "nowhere-in-particular",
  name: "Nowhere in Particular",
  region: "Not on any map",
  status: "dreaming",
  terrain: "hills",
  summary: "An invented place, so you can see what a real one will tell you.",
  story: [
    "Every place we take seriously will get a page like this one, from the first idea onwards. It will say what stage we’re at, what we know, and what we don’t.",
    "When a place moves from Dreaming to Scouting, or falls through, the page will say so. We’d rather be caught changing our minds than caught pretending.",
  ],
  amenities: ["What will be in the building, once there is a building"],
  experiences: ["What locals say is worth your time, once we’ve asked them"],
  gettingThere: "The last bus, the right side to sit on, and who to ask when you get off.",
  specimen: true,
};

for (const p of real)
  if (p.bookingUrl && p.status !== "open")
    throw new Error(`${p.name} has a bookingUrl but its status is "${p.status}". Only open places can take bookings.`);

export const places = real;
export const allPlaces = [...real, specimen];
export const statusOf = (p: Place) => statuses.find((s) => s.id === p.status)!;
