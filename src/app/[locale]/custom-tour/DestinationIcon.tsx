import type { Destination } from "@/data/customTour";

// Line icons for the "Where to" tiles, drawn on a 24px grid to match the
// stroke style of the site's SeaDecor motifs.
const WAVE = "M2 20.5c1.7-1.2 3.3-1.2 5 0s3.3 1.2 5 0 3.3-1.2 5 0 3.3 1.2 5 0";

const paths: Record<Destination, string[]> = {
  // sea stack pierced by an arch
  piedade: [
    "M3.5 18.5V12c0-3 1.3-5.6 3-7 1.2.9 2.6.9 3.7 0 2.1 1.4 3.6 3.4 4.1 6 .9-.7 2.1-.9 3.2-.4.8 1.8.9 4.5.9 7.9",
    "M8.5 18.5v-3.2a2.4 2.4 0 0 1 4.8 0v3.2",
    WAVE,
  ],
  // dome cave: skylight in the roof, a beam of light on the sand
  benagil: [
    "M2 19c0-4.5 1.2-8.4 3.3-10.9C7.3 5.7 9.6 4.5 12 4.5s4.7 1.2 6.7 3.6C20.8 10.6 22 14.5 22 19",
    "M10.4 7.2a1.6 1.1 0 1 0 3.2 0 1.6 1.1 0 1 0-3.2 0",
    "M10.8 9.5 8.6 15.5M13.2 9.5l2.2 6",
    "M5 19c2.2-2.3 4.5-3.5 7-3.5s4.8 1.2 7 3.5",
    "M2 19h20",
  ],
  // beach umbrella over the sand
  bay: [
    "M4 11.5a8 8 0 0 1 16 0z",
    "M12 3.5v8M8 11.5c0-4 1.8-8 4-8s4 4 4 8",
    "M12 11.5 14 18",
    "M3 18h18",
    WAVE,
  ],
  // cattails on the calm lagoon
  alvor: [
    "M8 18.5V10.5M8 10.5V6.2",
    "M7 6.5c0-1.2.4-2 1-2s1 .8 1 2v3c0 1.2-.4 2-1 2s-1-.8-1-2z",
    "M14.5 18.5V12M14.5 12V8.5",
    "M13.5 8.7c0-1.2.4-2 1-2s1 .8 1 2v2.6c0 1.2-.4 2-1 2s-1-.8-1-2z",
    "M11 18.5c0-3.6.9-6.4 2.4-8.2M17.5 18.5c0-2.6-.6-4.6-1.8-6",
    "M3 18.5h18M6 21.5h12",
  ],
  // the Cape St. Vincent lighthouse
  sagres: [
    "M9.8 20 11 9h2l1.2 11z",
    "M9.5 9h5M10.5 6.5h3V9h-3zM12 4.5v2",
    "M3 5.5l4.5 1.5M3 9.5l4.5-.8M21 5.5 16.5 7M21 9.5l-4.5-.8",
    "M4 20h16",
  ],
  // leaping dolphin above a wave
  dolphins: [
    "M4 15.5C6 10 11 6.8 16.6 7.4c1.6.2 3.1.8 4.4 1.9-1 .5-2.2.7-3.4.6-3.8.4-7.3 2.6-9.3 6.1",
    "M8.3 16 5.6 15.8l-1.4 2.9-.7-3.4",
    "M11.4 8.2c.4-1.6 1.4-2.7 2.7-3.2-.2.9-.1 1.8.3 2.6",
    "M12 12.5l-.6 2.6 2.4-1.8",
    "M17.2 8.9h.01",
    "M12 20.5c1.7-1.2 3.3-1.2 5 0s3.3 1.2 5 0",
  ],
  // compass star — let the captain decide
  surprise: [
    "M12 3l2.1 6.9L21 12l-6.9 2.1L12 21l-2.1-6.9L3 12l6.9-2.1z",
    "M12 10.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z",
    "M19 3.5v3M17.5 5h3",
  ],
};

const DestinationIcon = ({ id }: { id: Destination }) => (
  <svg
    viewBox="0 0 24 24"
    width="30"
    height="30"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {paths[id].map((d, i) => (
      <path key={i} d={d} />
    ))}
  </svg>
);

export default DestinationIcon;
