import type { ImageSourcePropType } from "react-native";

const EVENT_CARD_BACKGROUNDS = [
  "church-sanctuary",
  "church-altar",
  "church-cross",
  "church-sky",
  "church-stained-glass",
  "church-audience",
  "church-sunrise",
  "church-bell",
  "church-fellowship",
  "church-hall",
];

function hashString(value: string) {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }

  return hash;
}

export function getEventCardBackgroundSource(seed: string) {
  const safeSeed = seed.trim();
  const index = safeSeed ? hashString(safeSeed) % EVENT_CARD_BACKGROUNDS.length : 0;
  const picsumSeed = EVENT_CARD_BACKGROUNDS[index];

  return {
    uri: `https://picsum.photos/seed/${encodeURIComponent(picsumSeed)}/1200/800`,
  } satisfies ImageSourcePropType;
}
