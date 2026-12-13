import { useEffect, useRef } from "react";
import type { Ship } from "../lib/data";
import { spawnExplosion, spawnFlame } from "../lib/effects";
import { sfx } from "../lib/audio";

/** Rocket cursor with exhaust trail, plus an explosion on empty-space clicks. */
export default function CursorFX({ ship }: { ship: Ship }) {
  const rocketRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef(ship.trail);

  useEffect(() => {
    trailRef.current = ship.trail;
  }, [ship]);

  useEffect(() => {
    let lastX = -100;
    let lastY = -100;
    let angle = 0;
    let lastFlame = 0;

    const onMove = (e: MouseEvent) => {
      const el = rocketRef.current;
      if (!el) return;
      const x = e.clientX;
      const y = e.clientY;
      const dx = x - lastX;
      const dy = y - lastY;
      if (Math.hypot(dx, dy) > 3) {
        angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        const now = Date.now();
        if (now - lastFlame > 25) {
          spawnFlame(x, y, angle, trailRef.current);
          lastFlame = now;
        }
        lastX = x;
        lastY = y;
      }
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (target?.closest("button, a, input, .ship-card, .meteor, .modal-box")) return;
      sfx.explosion();
      spawnExplosion(e.clientX, e.clientY, trailRef.current);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <div
      ref={rocketRef}
      className="rocket-cursor"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ship.svg }}
    />
  );
}
