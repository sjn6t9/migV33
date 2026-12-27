// One international airport in every country (made by scripts/world.mjs), in the same shape as the panel's destinations.
import list from "./world.json";
export const WORLD = list.map(([cc, en, bn, code, city, name, lat, lon, tz, note]) => ({ cc, country: en, countryBn: bn, code, city, name, lat, lon, tz, via: note === 1, shut: note === 2 }));
export const SPOTS = WORLD.filter(w => !w.via); // each airport once
