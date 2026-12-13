import { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  size: number;
  alpha: number;
  speed: number;
  color: string;
}

const COLORS = ["#ffffff", "#b78aff", "#00f0ff", "#ff477e"];

/** Full-screen parallax starfield on a canvas. Stretches into streaks while warping. */
export default function Starfield({ warping }: { warping: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const warpRef = useRef(warping);

  useEffect(() => {
    warpRef.current = warping;
  }, [warping]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let stars: Star[] = [];
    let speedMul = 1;
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    let raf = 0;

    const makeStar = (): Star => ({
      x: Math.random() * w,
      y: Math.random() * h,
      size: Math.random() * 1.8 + 0.3,
      alpha: Math.random(),
      speed: Math.random() * 0.4 + 0.1,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    });

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
      const count = Math.min(500, Math.floor((w * h) / 4000));
      stars = Array.from({ length: count }, makeStar);
    };

    const onMove = (e: MouseEvent) => {
      tx = e.clientX / w - 0.5;
      ty = e.clientY / h - 0.5;
    };

    const draw = () => {
      const warp = warpRef.current;
      // Ease the speed toward the target so warp feels smooth in and out.
      speedMul += ((warp ? 35 : 1) - speedMul) * 0.08;
      const motion = reduce ? 0 : speedMul;
      px += (tx - px) * 0.05;
      py += (ty - py) * 0.05;

      const g = ctx.createRadialGradient(w / 2, h / 3, 50, w / 2, h / 2, w);
      g.addColorStop(0, warp ? "rgba(80,20,120,0.7)" : "rgba(38,18,68,0.4)");
      g.addColorStop(0.5, "rgba(12,10,26,0.6)");
      g.addColorStop(1, "#06050c");
      ctx.globalAlpha = 1;
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      for (const s of stars) {
        if (motion) {
          s.y += s.speed * motion;
          if (s.y > h) {
            s.y = 0;
            s.x = Math.random() * w;
          }
        }
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.strokeStyle = s.color;
        if (speedMul > 3) {
          ctx.lineWidth = s.size * 1.5;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x, s.y + s.speed * 40);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(s.x + px * s.speed * 4, s.y + py * s.speed * 4, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      if (!reduce) raf = requestAnimationFrame(draw);
    };

    const onResize = () => {
      resize();
      if (reduce) draw();
    };

    resize();
    window.addEventListener("resize", onResize);
    if (!reduce) {
      window.addEventListener("mousemove", onMove);
      raf = requestAnimationFrame(draw);
    } else {
      draw();
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return <canvas ref={canvasRef} id="spaceCanvas" aria-hidden="true" />;
}
