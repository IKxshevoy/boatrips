// Data for the custom-tour builder. All copy lives in the `custom_tour`
// messages namespace; ids here double as translation keys.

export type VesselId =
  | "traditional"
  | "speedboat"
  | "cruiser"
  | "yacht"
  | "catamaran";

export interface Vessel {
  id: VesselId;
  image: string;
  /** max guests on board */
  capacity: number;
  /** translation keys under `custom_tour.vessels.<id>.tags` */
  tags: string[];
}

export const vessels: Vessel[] = [
  {
    id: "traditional",
    image: "/classic/3.webp",
    capacity: 9,
    tags: ["grottoes", "authentic"],
  },
  {
    id: "speedboat",
    image: "/benagil/5.webp",
    capacity: 12,
    tags: ["fast", "far"],
  },
  {
    id: "yacht",
    image: "/yacht/7.webp",
    capacity: 8,
    tags: ["luxury", "sailing"],
  },
  {
    id: "cruiser",
    image: "/coastline/1.webp",
    capacity: 30,
    tags: ["groups", "shade"],
  },
  {
    id: "catamaran",
    image: "/catamaran/14.webp",
    capacity: 16,
    tags: ["space", "toys"],
  },
];

/** hero slideshow — boats in their most beautiful spots */
export const heroSlides = [
  "/yacht/7.webp",
  "/sunset/3.webp",
  "/benagil/5.webp",
  "/catamaran/6.webp",
];

export const MAX_CAPACITY = Math.max(...vessels.map((v) => v.capacity));

export const durations = ["1h", "2h", "half", "full", "expedition"] as const;
export const times = ["sunrise", "morning", "afternoon", "sunset", "night"] as const;

export const destinations = [
  "piedade",
  "benagil",
  "bay",
  "alvor",
  "sagres",
  "dolphins",
  "surprise",
] as const;

export const extras = [
  "snorkel",
  "paddle",
  "swim",
  "fishing",
  "drinks",
  "food",
  "photo",
  "decor",
  "music",
  "guide",
] as const;

export const occasions = [
  "family",
  "romance",
  "proposal",
  "birthday",
  "friends",
  "corporate",
  "shoot",
] as const;

/** a few big ideas to spark imagination */
export const ideas = ["sagres", "proposal", "party", "dawn"] as const;

/** option rows that get an "Other…" chip with a free-text field */
export const otherRows = ["duration", "time", "where", "onboard", "occasion"] as const;
export type OtherRow = (typeof otherRows)[number];

export type Duration = (typeof durations)[number];
export type TimeOfDay = (typeof times)[number];
export type Destination = (typeof destinations)[number];
export type Extra = (typeof extras)[number];
export type Occasion = (typeof occasions)[number];
