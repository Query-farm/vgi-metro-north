export type Agency = "mta" | "metro_north" | "njtransit";
export type FeedKind = "static" | "realtime";
export type Product = "schedule" | "trip_updates" | "vehicles" | "alerts";
export type Auth = "none" | "mta_bus" | "njt_rail" | "njt_bus";

export interface Feed {
  id: string;
  dataset: string;
  name: string;
  kind: FeedKind;
  url: string;
  auth: Auth;
  products: Product[];
}

export const AGENCY: Agency = "metro_north";

const mtaRt = "https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/";
const schedules = "https://rrgtfsfeeds.s3.amazonaws.com/";
const schedule = (id: string, name: string, file: string): Feed => ({
  id,
  dataset: id,
  name,
  kind: "static",
  url: schedules + file,
  auth: "none",
  products: ["schedule"],
});
const realtime = (
  id: string,
  dataset: string,
  name: string,
  path: string,
  products: Product[] = ["trip_updates", "vehicles"],
): Feed => ({
  id,
  dataset,
  name,
  kind: "realtime",
  url: mtaRt + path,
  auth: "none",
  products,
});

export const FEEDS: Feed[] = [
  schedule("metro_north", "Metro-North east of Hudson schedules", "gtfsmnr.zip"),
  realtime("metro_north_realtime", "metro_north", "Metro-North train updates", "mnr%2Fgtfs-mnr"),
  realtime("metro_north_alerts", "metro_north", "Metro-North service alerts", "camsys%2Fmnr-alerts", ["alerts"]),
];

export function getFeed(provider: Agency, id: string, product?: Product): Feed {
  if (provider !== AGENCY) throw new Error(`This worker serves ${AGENCY}, not ${provider}`);
  const feed = FEEDS.find((f) => f.id === id);
  if (!feed) throw new Error(`Unknown ${provider} feed; use ${provider}.main.feeds to list valid feed IDs`);
  if (product && !feed.products.includes(product))
    throw new Error(`Feed ${id} does not supply ${product}; use feeds to choose a compatible feed`);
  return feed;
}

/** Explicit operator configuration, also used by the offline HTTP fixture suite. */
export function endpoint(provider: Agency, feed: Feed): string {
  return process.env[`${provider}_${feed.id}_URL`.toUpperCase()] || feed.url;
}
