export interface Beer {
  name: string;
  model: string;
  poster: string;
  volume: number;
  abv: number;
  description: string;
  color: string;
  dark?: boolean;
  tilt: number;
  yaw: number;
  spin: number;
}

export const beers: Beer[] = [
  {
    name: "Högdalen Inte Hazy IPA",
    model: "/3d/hogdalen-inte-hazy-ipa-33cl.glb",
    poster: "/3d/hogdalen.webp",
    volume: 33,
    abv: 6.2,
    description:
      "Grön som linjen, klar som dagen. Vår egen hyllning till Högdalen och linje 19.",
    color: "var(--color-glb-green)",
    tilt: -0.22,
    yaw: 0.13,
    spin: 1.8,
  },
  {
    name: "Gullmars IPA",
    model: "/3d/gullmars-ipa-33cl.glb",
    poster: "/3d/gullmars.webp",
    volume: 33,
    abv: 5.8,
    description:
      "Tre spår möts på Gullmarsplan. Här möts tre humlesorter i en ljus, disig och frisk IPA.",
    color: "var(--color-glb-black)",
    dark: true,
    tilt: 0.21,
    yaw: 0,
    spin: -2.6,
  },
  {
    name: "Bira Bira Bira",
    model: "/3d/bira-bira-bira-44cl.glb",
    poster: "/3d/bira.webp",
    volume: 44,
    abv: 5,
    description:
      "En ofiltrerad ljus lager. Bryggd för att delas, precis som den där ramsan alla kan.",
    color: "var(--color-glb-green-200)",
    tilt: -0.14,
    yaw: 0,
    spin: 3.5,
  },
];
