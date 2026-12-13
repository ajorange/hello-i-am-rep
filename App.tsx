import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./darkplay.css";
import Starfield from "./components/Starfield";
import CursorFX from "./components/CursorFX";
import Defense from "./components/Defense";
import Hero from "./components/Hero";
import PlanetBar from "./components/PlanetBar";
import GameCard from "./components/GameCard";
import { HangarModal, LegalModal, WarpResult } from "./components/Modals";
import type { LegalKey } from "./components/Modals";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { sfx } from "./lib/audio";
import {
  API_URL,
  DEFAULT_SHIP_ID,
  FALLBACK_GAMES,
  MASCOT_LINES,
  PLANET_TITLES,
  SHIPS,
  getRankInfo,
  isGame,
  matchesPlanet,
} from "./lib/data";
import type { Game, PlanetId } from "./lib/data";

type FeedStatus = "loading" | "live" | "sample";

const randomLine = () => MASCOT_LINES[Math.floor(Math.random() * MASCOT_LINES.length)];

export default function App() {
  // ----- persisted player state -----
  const [xp, setXP] = useLocalStorage<number>("darkplay_xp", 0);
  const [favorites, setFavorites] = useLocalStorage<string[]>("darkplay_favs", []);
  const [recent, setRecent] = useLocalStorage<string[]>("darkplay_recent", []);
  const [shipId, setShipId] = useLocalStorage<string>("darkplay_ship", DEFAULT_SHIP_ID);
  const [muted, setMuted] = useLocalStorage<boolean>("darkplay_muted", false);

  // ----- session state -----
  const [games, setGames] = useState<Game[]>([]);
  const [feed, setFeed] = useState<FeedStatus>("loading");
  const [planet, setPlanet] = useState<PlanetId>("All");
  const [query, setQuery] = useState("");
  const [defense, setDefense] = useState(false);
  const [blasted, setBlasted] = useState(0);
  const [warping, setWarping] = useState(false);
  const [warpResult, setWarpResult] = useState<Game | null>(null);
  const [hangarOpen, setHangarOpen] = useState(false);
  const [legal, setLegal] = useState<LegalKey | null>(null);
  const [mascotMsg, setMascotMsg] = useState(MASCOT_LINES[0]);
  const warpTimer = useRef(0);

  const ship = SHIPS.find((s) => s.id === shipId) ?? SHIPS[0];
  const { rank, pct } = getRankInfo(xp);

  // ----- audio mute sync -----
  useEffect(() => {
    sfx.enabled = !muted;
  }, [muted]);

  // ----- load catalog -----
  useEffect(() => {
    const ac = new AbortController();
    fetch(API_URL, { signal: ac.signal })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<unknown>;
      })
      .then((data) => {
        const list = Array.isArray(data) ? data.filter(isGame) : [];
        if (list.length === 0) throw new Error("empty feed");
        setGames(list);
        setFeed("live");
      })
      .catch(() => {
        if (ac.signal.aborted) return;
        setGames(FALLBACK_GAMES);
        setFeed("sample");
      });
    return () => ac.abort();
  }, []);

  // ----- cleanup warp timer & Escape-to-close -----
  useEffect(() => {
    const timer = warpTimer;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setHangarOpen(false);
      setLegal(null);
      setWarpResult(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // ----- announce promotions -----
  const prevRankRef = useRef(rank.title);
  useEffect(() => {
    if (prevRankRef.current !== rank.title) {
      prevRankRef.current = rank.title;
      sfx.levelUp();
      setMascotMsg(`Astro: PROMOTED! You are now a ${rank.title}!`);
    }
  }, [rank.title]);

  // ----- actions -----
  const gainXP = useCallback(
    (amount: number) => {
      setXP((x) => x + amount);
      sfx.xpChime();
    },
    [setXP]
  );

  const recordPlay = useCallback(
    (title: string) => setRecent((list) => [title, ...list.filter((t) => t !== title)].slice(0, 24)),
    [setRecent]
  );

  const handleLaunch = (game: Game) => {
    sfx.launchGame();
    recordPlay(game.title);
    gainXP(50);
  };

  const onMascotClick = () => {
    sfx.astroChirp();
    gainXP(5);
    setMascotMsg(randomLine());
  };

  const launchWarp = () => {
    if (warping || games.length === 0) return;
    sfx.warpDrive();
    setWarping(true);
    setMascotMsg("Astro: WARP DRIVE ENGAGED! Teleporting...");
    warpTimer.current = window.setTimeout(() => {
      const pick = games[Math.floor(Math.random() * games.length)];
      setWarping(false);
      setWarpResult(pick);
      recordPlay(pick.title);
      gainXP(35);
      setMascotMsg(`Astro: Target locked: ${pick.title}!`);
    }, 1200);
  };

  const toggleFavorite = (title: string) => {
    sfx.uiClick();
    if (favorites.includes(title)) {
      setFavorites((f) => f.filter((x) => x !== title));
    } else {
      setFavorites((f) => [...f, title]);
      gainXP(10);
    }
  };

  const toggleDefense = () => {
    const next = !defense;
    sfx.uiClick();
    setDefense(next);
    setMascotMsg(next ? "Astro: Meteor alert! Defend the sector!" : randomLine());
  };

  const onMeteorBlast = () => {
    sfx.meteorBlast();
    setBlasted((b) => b + 1);
    gainXP(25);
    setMascotMsg(`Astro: Direct hit! Blasted: ${blasted + 1} (+25 XP)`);
  };

  const toggleMute = () => {
    const next = !muted;
    sfx.enabled = !next;
    setMuted(next);
    if (!next) sfx.uiClick();
  };

  const selectPlanet = (p: PlanetId) => {
    sfx.planetSector(p);
    setPlanet(p);
  };

  const equipShip = (id: string) => {
    sfx.hangarEquip();
    setShipId(id);
  };

  const openHangar = () => {
    sfx.uiClick();
    setHangarOpen(true);
  };

  const openLegal = (doc: LegalKey) => {
    sfx.uiClick();
    setLegal(doc);
  };

  // ----- derived list -----
  const visible = useMemo(() => {
    let base: Game[];
    if (planet === "Favorites") {
      base = games.filter((g) => favorites.includes(g.title));
    } else if (planet === "Recent") {
      base = recent
        .map((t) => games.find((g) => g.title === t))
        .filter((g): g is Game => Boolean(g));
    } else {
      base = games.filter((g) => matchesPlanet(g, planet));
    }
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (g) => g.title.toLowerCase().includes(q) || (g.category ?? "").toLowerCase().includes(q)
    );
  }, [games, planet, query, favorites, recent]);

  const emptyCopy =
    planet === "Favorites"
      ? { title: "No favorites yet", hint: "Tap the 🤍 on any game to save it here." }
      : planet === "Recent"
      ? { title: "No recent plays", hint: "Launch a game and it will appear here." }
      : { title: "No games detected in this planetary sector", hint: "Try searching for 'Drift', 'Horror', or 'Moto'." };

  return (
    <>
      <Starfield warping={warping} />
      <CursorFX ship={ship} />
      <Defense active={defense} trail={ship.trail} onBlast={onMeteorBlast} />

      <header>
        <a href="#" className="logo">
          DARK<span>PLAY</span>
        </a>
        <div className="header-panel">
          <div className="xp-badge">
            <span className="xp-rank">{rank.title}</span>
            <div className="xp-bar-wrap" aria-hidden="true">
              <div className="xp-bar-fill" style={{ width: `${pct}%` }} />
            </div>
            <span className="xp-value">{xp} XP</span>
          </div>
          <button
            type="button"
            className={`btn-cyber ${defense ? "active" : ""}`}
            aria-pressed={defense}
            onClick={toggleDefense}
          >
            ☄️ DEFENSE: <span>{defense ? "ONLINE" : "OFF"}</span>
          </button>
          <button type="button" className="btn-cyber" onClick={openHangar}>
            🛸 HANGAR
          </button>
          <button type="button" className="btn-cyber" aria-pressed={!muted} onClick={toggleMute}>
            {muted ? "🔇 MUTED" : "🔊 SFX"}
          </button>
        </div>
      </header>

      <Hero
        query={query}
        onQueryChange={setQuery}
        onWarp={launchWarp}
        warping={warping}
        message={mascotMsg}
        onMascotClick={onMascotClick}
      />

      <PlanetBar active={planet} onSelect={selectPlanet} />

      <main id="games">
        <div className="section-head">
          <h2>{PLANET_TITLES[planet]}</h2>
          <div className="section-meta">
            <span className="game-count">
              {feed === "loading" ? "Scanning universe..." : `${visible.length} Cosmic Games Online`}
            </span>
            {feed === "sample" && (
              <p className="feed-note">⚠️ Live feed unavailable — showing sample sector data.</p>
            )}
          </div>
        </div>

        <div className="games">
          {feed === "loading" ? (
            <div className="state-box">
              <h3>Calibrating deep-space sensors...</h3>
              <p>Loading free browser games.</p>
            </div>
          ) : visible.length === 0 ? (
            <div className="state-box">
              <h3>{emptyCopy.title}</h3>
              <p>{emptyCopy.hint}</p>
            </div>
          ) : (
            visible.map((g) => (
              <GameCard
                key={`${g.url}-${g.title}`}
                game={g}
                favorited={favorites.includes(g.title)}
                onToggleFavorite={toggleFavorite}
                onLaunch={handleLaunch}
              />
            ))
          )}
        </div>
      </main>

      <footer>
        <div className="logo" style={{ justifyContent: "center" }}>
          DARK<span>PLAY</span>
        </div>
        <p className="footer-tagline">The Cosmic Web Arcade. Curated by Astro.</p>
        <div className="footer-links">
          <button type="button" onClick={() => openLegal("privacy")}>Privacy Policy</button>
          <button type="button" onClick={() => openLegal("terms")}>Terms of Service</button>
          <button type="button" onClick={() => openLegal("dmca")}>DMCA / Copyright</button>
          <button type="button" onClick={() => openLegal("contact")}>Contact Us</button>
        </div>
        <p className="footer-copy">
          DarkPlay does not claim ownership of games embedded from third-party publisher networks.
          <br />© 2026 DarkPlay Arcade. Built for web gaming.
        </p>
      </footer>

      {hangarOpen && (
        <HangarModal activeId={ship.id} onEquip={equipShip} onClose={() => setHangarOpen(false)} />
      )}
      {legal && <LegalModal doc={legal} onClose={() => setLegal(null)} />}
      {warpResult && (
        <WarpResult
          game={warpResult}
          onLaunch={() => {
            handleLaunch(warpResult);
            setWarpResult(null);
          }}
          onClose={() => setWarpResult(null)}
        />
      )}
    </>
  );
}
