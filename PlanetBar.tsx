import { PLANETS } from "../lib/data";
import type { PlanetId } from "../lib/data";

interface PlanetBarProps {
  active: PlanetId;
  onSelect: (planet: PlanetId) => void;
}

export default function PlanetBar({ active, onSelect }: PlanetBarProps) {
  return (
    <section className="planet-system" aria-label="Planetary sectors">
      <div className="planet-title">✦ Choose Planetary Orbit ✦</div>
      <div className="planets-row">
        {PLANETS.map((p) => {
          const isActive = active === p.id;
          return (
            <button
              key={p.id}
              type="button"
              className={`planet-btn ${isActive ? "active" : ""}`}
              aria-pressed={isActive}
              onClick={() => onSelect(p.id)}
            >
              <div className={`planet-orb ${p.className}`}>
                {(p.id === "Action" || p.id === "Recent") && (
                  <div
                    className="planet-ring"
                    style={p.id === "Recent" ? { borderColor: "rgba(168,85,247,0.7)" } : undefined}
                  />
                )}
              </div>
              <span className="planet-name">{p.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
