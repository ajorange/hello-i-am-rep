import { MASCOT_SVG } from "../lib/data";

interface HeroProps {
  query: string;
  onQueryChange: (value: string) => void;
  onWarp: () => void;
  warping: boolean;
  message: string;
  onMascotClick: () => void;
}

export default function Hero({
  query,
  onQueryChange,
  onWarp,
  warping,
  message,
  onMascotClick,
}: HeroProps) {
  return (
    <section className="hero">
      <div className="hero-container">
        <div className="hero-text">
          <div className="hero-badge">🛸 ZERO GRAVITY • INSTANT ARCADE</div>
          <h1>
            PLAY BROWSER GAMES <span>ACROSS THE GALAXY.</span>
          </h1>
          <p>Fly between planetary sectors or engage Warp Drive into instant random action.</p>
          <div className="action-row">
            <div className="search-wrapper">
              <span className="search-icon" aria-hidden="true">🔍</span>
              <input
                type="search"
                aria-label="Search games"
                placeholder="Search cosmic catalog (Slope, FNAF, Moto)..."
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
              />
            </div>
            <button className="btn-warp" onClick={onWarp} disabled={warping}>
              {warping ? "🌀 WARPING..." : "⚡ WARP DRIVE [RANDOM]"}
            </button>
          </div>
        </div>

        <div className="mascot-wrap">
          <div
            className="mascot-svg"
            role="button"
            tabIndex={0}
            aria-label="Talk to Astro, your mascot"
            onClick={onMascotClick}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onMascotClick();
              }
            }}
            dangerouslySetInnerHTML={{ __html: MASCOT_SVG }}
          />
          <div className="mascot-speech" aria-live="polite">
            {message}
          </div>
        </div>
      </div>
    </section>
  );
}
