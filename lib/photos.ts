/** Nana's own pictures. Copies made for the web, with the location data taken out. */
export type Photo = { src: string; alt: string; w: number; h: number };
const p = (name: string, alt: string, w: number, h: number): Photo => ({ src: `/images/mine/${name}.webp`, alt, w, h });

export const PHOTOS = {
  coffeeShelves: p("coffee-1", "A coffee shop corner with plaster shelves full of cups, books and plants, beside a sunny window", 1600, 900),
  coffeePlants: p("coffee-2", "A stand of small cacti and bags of coffee against a white coffee shop wall", 1600, 900),
  jazz: p("jazz", "A jazz trio of drums, upright bass and piano playing under blue light at Parker Jazz Club", 2000, 1125),
  stadium: p("stadium", "A soccer match at Lumen Field at sunset, seen from the stands", 2000, 1125),
  tennis: p("tennis", "A tennis racket held out over a blue court", 900, 1600),
  austin: p("austin", "Sunset over still water in Austin, with a bridge on the horizon", 2000, 1125),
  akomapa: p("akomapa", "Two people from Akomapa smiling at work on a clinic day", 1350, 1342),
};

export const ROSES = [
  p("flower-4", "A pink rose opening against a blue sky", 1600, 1065),
  p("flower-1", "A pink rose in full bloom among dark leaves", 1600, 1065),
  p("flower-2", "A pink rose close up, lit from behind", 1600, 1065),
  p("flower-3", "A pink rose beside a white fence", 1600, 1065),
];
export const SMALL_FLOWERS = [
  p("flower-5", "A single daisy in dark grass", 508, 338),
  p("flower-7", "White roses against a deep blue sky", 508, 338),
  p("flower-8", "Daisies scattered in long grass", 508, 338),
  p("flower-9", "Three white roses in full bloom", 508, 338),
  p("flower-6", "A daisy turned up to the light", 508, 338),
  p("flower-10", "A bush of white roses in the sun", 508, 338),
];
