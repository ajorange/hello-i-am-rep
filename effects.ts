/** Imperative DOM particle effects (flames, explosions). Respects reduced-motion. */

const rand = (min: number, max: number) => Math.random() * (max - min) + min;
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function spawnFlame(x: number, y: number, angle: number, colors: string[]) {
  if (reduceMotion()) return;
  const r = ((angle - 90) * Math.PI) / 180;
  const bx = x - Math.cos(r) * 16;
  const by = y - Math.sin(r) * 16;
  const color = pick(colors);
  const size = Math.floor(rand(6, 14));

  const p = document.createElement("div");
  p.className = "flame-particle";
  Object.assign(p.style, {
    width: `${size}px`,
    height: `${size}px`,
    background: color,
    boxShadow: `0 0 10px ${color}`,
    left: `${bx + rand(-3, 3)}px`,
    top: `${by + rand(-3, 3)}px`,
  });
  document.body.appendChild(p);
  window.setTimeout(() => p.remove(), 400);
}

export function spawnExplosion(x: number, y: number, colors: string[]) {
  if (reduceMotion()) return;

  const ring = document.createElement("div");
  ring.className = "shockwave";
  Object.assign(ring.style, { width: "75px", height: "75px", left: `${x}px`, top: `${y}px` });
  document.body.appendChild(ring);
  window.setTimeout(() => ring.remove(), 450);

  const count = 18;
  for (let i = 0; i < count; i++) {
    const spark = document.createElement("div");
    spark.className = "boom-spark";
    const angle = ((Math.PI * 2) / count) * i + rand(0, 0.4);
    const speed = rand(25, 85);
    const size = rand(4, 10);
    const color = pick(colors);
    Object.assign(spark.style, {
      width: `${size}px`,
      height: `${size}px`,
      background: color,
      boxShadow: `0 0 12px ${color}`,
      left: `${x}px`,
      top: `${y}px`,
    });
    spark.style.setProperty("--tx0", "0px");
    spark.style.setProperty("--ty0", "0px");
    spark.style.setProperty("--tx1", `${Math.cos(angle) * speed}px`);
    spark.style.setProperty("--ty1", `${Math.sin(angle) * speed}px`);
    document.body.appendChild(spark);
    window.setTimeout(() => spark.remove(), 650);
  }
}
