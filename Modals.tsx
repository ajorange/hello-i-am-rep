import type { ReactNode } from "react";
import { SHIPS } from "../lib/data";
import type { Game } from "../lib/data";

export type LegalKey = "privacy" | "terms" | "dmca" | "contact";

function Shell({ onClose, children, label }: { onClose: () => void; children: ReactNode; label: string }) {
  return (
    <div
      className="cosmic-modal open"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        {children}
      </div>
    </div>
  );
}

interface HangarProps {
  activeId: string;
  onEquip: (id: string) => void;
  onClose: () => void;
}

export function HangarModal({ activeId, onEquip, onClose }: HangarProps) {
  return (
    <Shell onClose={onClose} label="Ship hangar">
      <h2 className="modal-title">🛸 THE SHIP HANGAR</h2>
      <p style={{ color: "var(--text-muted)", fontSize: 14 }}>
        Select your custom rocket ship cursor and plasma exhaust trail:
      </p>
      <div className="hangar-grid">
        {SHIPS.map((s) => {
          const equipped = s.id === activeId;
          return (
            <button
              key={s.id}
              type="button"
              className={`ship-card ${equipped ? "active" : ""}`}
              aria-pressed={equipped}
              onClick={() => onEquip(s.id)}
            >
              <div className="ship-preview" dangerouslySetInnerHTML={{ __html: s.svg }} />
              <div className="ship-title">{s.name}</div>
              <div className="ship-trail-tag">{equipped ? "EQUIPPED" : "EQUIP"}</div>
            </button>
          );
        })}
      </div>
    </Shell>
  );
}

const LEGAL_COPY: Record<LegalKey, { title: string; body: ReactNode }> = {
  privacy: {
    title: "Privacy Policy",
    body: (
      <>
        <p>DarkPlay respects your privacy. Third-party ad networks (like GameMonetize) may serve cookies.</p>
        <p>
          Local storage is used only on your device to save your XP, rank, favorites, recent plays, ship and
          sound settings. Nothing is sent to our servers.
        </p>
      </>
    ),
  },
  terms: {
    title: "Terms of Service",
    body: (
      <p>By accessing DarkPlay, you agree to play games for personal entertainment only.</p>
    ),
  },
  dmca: {
    title: "DMCA / Copyright",
    body: (
      <p>
        DarkPlay does not claim ownership of games embedded from third-party publisher networks. For takedown
        requests: <strong>orangeisacoolboy@gmail.com</strong>.
      </p>
    ),
  },
  contact: {
    title: "Mission Control",
    body: (
      <p>
        Contact DarkPlay at:
        <br />
        <strong style={{ fontSize: 16 }}>orangeisacoolboy@gmail.com</strong>
      </p>
    ),
  },
};

export function LegalModal({ doc, onClose }: { doc: LegalKey; onClose: () => void }) {
  const copy = LEGAL_COPY[doc];
  return (
    <Shell onClose={onClose} label={copy.title}>
      <div className="modal-body">
        <h2 className="modal-title">{copy.title}</h2>
        {copy.body}
      </div>
    </Shell>
  );
}

interface WarpResultProps {
  game: Game;
  onLaunch: () => void;
  onClose: () => void;
}

export function WarpResult({ game, onLaunch, onClose }: WarpResultProps) {
  return (
    <Shell onClose={onClose} label="Warp destination">
      <div className="warp-result">
        <h2 className="modal-title">⚡ WARP COMPLETE</h2>
        <p style={{ color: "var(--text-muted)", margin: 0 }}>Your random destination is locked in:</p>
        <h3 style={{ fontFamily: "Orbitron, sans-serif", margin: "12px 0 0" }}>{game.title}</h3>
        {game.thumb && <img className="warp-thumb" src={game.thumb} alt="" />}
        <div className="warp-actions">
          <a
            href={game.url}
            target="_blank"
            rel="noopener noreferrer"
            className="play-link"
            onClick={onLaunch}
          >
            LAND ON PLANET ↗
          </a>
          <button type="button" className="btn-cyber" onClick={onClose}>
            🛰️ STAY IN ORBIT
          </button>
        </div>
      </div>
    </Shell>
  );
}
