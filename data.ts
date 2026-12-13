export interface Game {
  title: string;
  category?: string;
  tags?: string;
  thumb: string;
  url: string;
}

export type PlanetId = "All" | "Horror" | "Action" | "Racing" | "Shooting" | "Favorites" | "Recent";

export interface Planet {
  id: PlanetId;
  label: string;
  className: string;
}

export const PLANETS: Planet[] = [
  { id: "All", label: "All Stars", className: "p-all" },
  { id: "Horror", label: "Horror 👻", className: "p-horror" },
  { id: "Action", label: "Action ⚔️", className: "p-action" },
  { id: "Racing", label: "Racing 🏎️", className: "p-racing" },
  { id: "Shooting", label: "Shooting 🎯", className: "p-shooting" },
  { id: "Favorites", label: "Favorites ❤️", className: "p-favs" },
  { id: "Recent", label: "Recent 🕒", className: "p-recent" },
];

export const PLANET_TITLES: Record<PlanetId, string> = {
  All: "Cosmic Catalog",
  Horror: "Horror Sector",
  Action: "Action Sector",
  Racing: "Racing Sector",
  Shooting: "Shooting Sector",
  Favorites: "Supernova Favorites",
  Recent: "Chrono History (Recent)",
};

export interface Ship {
  id: string;
  name: string;
  trail: string[];
  svg: string;
}

export const SHIPS: Ship[] = [
  {
    id: "pioneer",
    name: "The Pioneer",
    trail: ["#ffea00", "#ff6600", "#9b5cf6"],
    svg: `<svg viewBox="0 0 40 40" fill="none"><path d="M20 2 Q28 14 26 28 L14 28 Q12 14 20 2 Z" fill="#ffffff"/><path d="M20 2 Q28 14 26 28 L20 28 Z" fill="#cfc8ee"/><path d="M14 20 L6 29 L14 28 Z" fill="#9b5cf6"/><path d="M26 20 L34 29 L26 28 Z" fill="#ff477e"/><circle cx="20" cy="14" r="4.5" fill="#06050c" stroke="#00f0ff" stroke-width="1.5"/><rect x="17" y="28" width="6" height="3" rx="1.5" fill="#ffaa00"/></svg>`,
  },
  {
    id: "phantom",
    name: "Crimson Phantom",
    trail: ["#ff0055", "#ff477e", "#9d0208"],
    svg: `<svg viewBox="0 0 40 40" fill="none"><path d="M20 2 L28 26 L20 23 L12 26 Z" fill="#1b121e" stroke="#ff0055" stroke-width="1.5"/><path d="M12 18 L2 28 L12 25 Z" fill="#ff0055"/><path d="M28 18 L38 28 L28 25 Z" fill="#ff0055"/><circle cx="20" cy="13" r="3" fill="#ff477e"/></svg>`,
  },
  {
    id: "saucer",
    name: "Alien Saucer",
    trail: ["#00ff88", "#00f0ff", "#a2f5ff"],
    svg: `<svg viewBox="0 0 40 40" fill="none"><ellipse cx="20" cy="20" rx="18" ry="7" fill="#142820" stroke="#00ff88" stroke-width="2"/><ellipse cx="20" cy="16" rx="9" ry="8" fill="#00ff88" opacity="0.6"/><circle cx="12" cy="21" r="1.5" fill="#ffffff"/><circle cx="20" cy="22" r="1.5" fill="#ffffff"/><circle cx="28" cy="21" r="1.5" fill="#ffffff"/></svg>`,
  },
  {
    id: "striker",
    name: "Solar Striker",
    trail: ["#ffb703", "#fb8500", "#ffffff"],
    svg: `<svg viewBox="0 0 40 40" fill="none"><polygon points="20,2 29,28 20,22 11,28" fill="#fb8500" stroke="#ffb703" stroke-width="2"/><polygon points="20,5 24,18 20,15 16,18" fill="#ffea00"/></svg>`,
  },
];

export const DEFAULT_SHIP_ID = "pioneer";

export const RANKS = [
  { minXP: 0, title: "Cadet 🪖" },
  { minXP: 100, title: "Scout 🛰️" },
  { minXP: 300, title: "Pilot 🛸" },
  { minXP: 600, title: "Commander ⚡" },
  { minXP: 1000, title: "Overlord 👑" },
];

export function getRankInfo(xp: number) {
  let idx = 0;
  RANKS.forEach((r, i) => {
    if (xp >= r.minXP) idx = i;
  });
  const current = RANKS[idx];
  const next = RANKS[idx + 1];
  const pct = next ? Math.min(100, ((xp - current.minXP) / (next.minXP - current.minXP)) * 100) : 100;
  return { rank: current, pct };
}

export const API_URL = "https://gamemonetize.com/feed.php?format=0&num=100&page=1";

export const FALLBACK_GAMES: Game[] = [
  {
    title: "Midnight at Moonbeam",
    category: "Horror",
    thumb: "https://img.gamemonetize.com/1bk7ejbvc36nqz88c6wps8sed8ruk3wz/512x384.jpg",
    url: "https://html5.gamemonetize.co/1bk7ejbvc36nqz88c6wps8sed8ruk3wz/",
  },
  {
    title: "Moto X3M Bike Race",
    category: "Racing",
    thumb: "https://img.gamemonetize.com/2p194v208e33n381fwhu2j5k0e3kbb9q/512x384.jpg",
    url: "https://html5.gamemonetize.co/2p194v208e33n381fwhu2j5k0e3kbb9q/",
  },
];

export function isGame(value: unknown): value is Game {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return typeof v.title === "string" && typeof v.url === "string";
}

export function matchesPlanet(game: Game, planet: PlanetId): boolean {
  if (planet === "All") return true;
  const p = planet.toLowerCase();
  return (
    (game.category ?? "").toLowerCase().includes(p) ||
    (game.tags ?? "").toLowerCase().includes(p)
  );
}

export const MASCOT_LINES = [
  "Astro: Blast off! Warp Drive is primed!",
  "Astro: Midnight at Moonbeam is scary!",
  "Astro: Turn on Defense and blast asteroids!",
  "Astro: Level up to become Galactic Overlord!",
];

export const MASCOT_SVG = `<svg viewBox="0 0 200 220" fill="none"><defs><linearGradient id="visorGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#9b5cf6"/><stop offset="50%" stop-color="#ff477e"/><stop offset="100%" stop-color="#00f0ff"/></linearGradient><linearGradient id="suitGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#2a2542"/><stop offset="100%" stop-color="#12101e"/></linearGradient></defs><rect x="50" y="110" width="22" height="50" rx="10" fill="#3b315c"/><rect x="128" y="110" width="22" height="50" rx="10" fill="#3b315c"/><path d="M55 160 Q61 185 61 175 Q61 185 67 160 Z" fill="#00f0ff" opacity="0.8"/><path d="M133 160 Q139 185 139 175 Q139 185 145 160 Z" fill="#00f0ff" opacity="0.8"/><path d="M60 110 Q100 95 140 110 L145 170 Q100 180 55 170 Z" fill="url(#suitGrad)" stroke="#4a3b70" stroke-width="3"/><circle cx="100" cy="135" r="12" fill="#141122" stroke="#9b5cf6" stroke-width="2"/><polygon points="100,128 107,139 93,139" fill="#00f0ff"/><path d="M58 115 Q35 135 48 155 Q55 145 62 130 Z" fill="#25203b" stroke="#4a3b70" stroke-width="2"/><path d="M142 115 Q165 135 152 155 Q145 145 138 130 Z" fill="#25203b" stroke="#4a3b70" stroke-width="2"/><circle cx="100" cy="65" r="48" fill="#1b172d" stroke="#5a4785" stroke-width="4"/><circle cx="100" cy="65" r="44" fill="#0e0c18"/><rect x="68" y="45" width="64" height="42" rx="18" fill="url(#visorGrad)"/><ellipse cx="88" cy="54" rx="14" ry="5" fill="#ffffff" opacity="0.4"/><line x1="100" y1="17" x2="100" y2="5" stroke="#9b5cf6" stroke-width="3"/><circle cx="100" cy="5" r="5" fill="#ff477e"/><circle cx="100" cy="5" r="8" fill="#ff477e" opacity="0.3"/><polygon points="30,40 33,48 41,51 33,54 30,62 27,54 19,51 27,48" fill="#ff477e" opacity="0.7"/><polygon points="170,80 172,85 177,87 172,89 170,94 168,89 163,87 168,85" fill="#00f0ff" opacity="0.8"/></svg>`;
