import type { Game } from "../lib/data";
import { sfx } from "../lib/audio";

interface GameCardProps {
  game: Game;
  favorited: boolean;
  onToggleFavorite: (title: string) => void;
  onLaunch: (game: Game) => void;
}

export default function GameCard({ game, favorited, onToggleFavorite, onLaunch }: GameCardProps) {
  return (
    <article className="game-card" onMouseEnter={() => sfx.hoverCard()}>
      <div className="thumb-wrap">
        <button
          type="button"
          className={`fav-btn ${favorited ? "active" : ""}`}
          aria-pressed={favorited}
          aria-label={favorited ? `Remove ${game.title} from favorites` : `Add ${game.title} to favorites`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(game.title);
          }}
        >
          {favorited ? "❤️" : "🤍"}
        </button>
        <img
          src={game.thumb}
          alt={game.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      </div>
      <div className="game-body">
        <div>
          <div className="game-meta">
            <span>{game.category || "Arcade"}</span>
            <span>⚡ Web</span>
          </div>
          <h3 title={game.title}>{game.title}</h3>
        </div>
        <a
          href={game.url}
          target="_blank"
          rel="noopener noreferrer"
          className="play-link"
          onClick={() => onLaunch(game)}
        >
          LAUNCH GAME ↗
        </a>
      </div>
    </article>
  );
}
