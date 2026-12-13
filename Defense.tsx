import { useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { spawnExplosion } from "../lib/effects";

interface Meteor {
  id: number;
  left: number;
  size: number;
  duration: number;
}

let meteorSeq = 0;

interface DefenseProps {
  active: boolean;
  trail: string[];
  onBlast: () => void;
}

/** Spawns meteors that fall across the screen while Defense mode is online. */
export default function Defense({ active, trail, onBlast }: DefenseProps) {
  const [meteors, setMeteors] = useState<Meteor[]>([]);
  const trailRef = useRef(trail);
  const onBlastRef = useRef(onBlast);

  useEffect(() => {
    trailRef.current = trail;
  }, [trail]);

  useEffect(() => {
    onBlastRef.current = onBlast;
  }, [onBlast]);

  useEffect(() => {
    if (!active) {
      setMeteors([]);
      return;
    }
    const id = window.setInterval(() => {
      const meteor: Meteor = {
        id: ++meteorSeq,
        left: Math.random() * (window.innerWidth - 120) + 40,
        size: Math.floor(Math.random() * 25) + 38,
        duration: Math.random() * 3.5 + 3,
      };
      setMeteors((list) => [...list.slice(-20), meteor]);
    }, 1800);
    return () => window.clearInterval(id);
  }, [active]);

  const remove = (id: number) => setMeteors((list) => list.filter((m) => m.id !== id));

  const blast = (id: number, e: ReactMouseEvent) => {
    e.stopPropagation();
    spawnExplosion(e.clientX, e.clientY, trailRef.current);
    remove(id);
    onBlastRef.current();
  };

  if (meteors.length === 0) return null;

  return (
    <div className="meteor-layer">
      {meteors.map((m) => (
        <button
          key={m.id}
          type="button"
          className="meteor"
          aria-label="Blast meteor"
          style={{ left: m.left, width: m.size, height: m.size, animationDuration: `${m.duration}s` }}
          onClick={(e) => blast(m.id, e)}
          onAnimationEnd={() => remove(m.id)}
        >
          <svg viewBox="0 0 100 100" fill="none">
            <polygon points="50,5 85,25 95,65 65,95 25,85 5,55 15,20" fill="#422238" stroke="#ff477e" strokeWidth="4" />
            <circle cx="40" cy="40" r="10" fill="#221220" />
            <circle cx="70" cy="65" r="8" fill="#221220" />
          </svg>
        </button>
      ))}
    </div>
  );
}
