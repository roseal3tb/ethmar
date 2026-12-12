import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import type { PointerEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * Hand-built 3D art for each project — no photos.
 * Every piece is a stack of SVG planes at different depths inside a
 * perspective box, so it reads as an object and tilts with the pointer.
 */

const MINT = "#c8ded3";
const GOLD = "#c6a45c";

type Layer = { z: number; node: ReactNode };

function svg(children: ReactNode) {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible" aria-hidden>
      {children}
    </svg>
  );
}

const ring = (n: number, r: number, cx = 100, cy = 100, off = -Math.PI / 2) =>
  Array.from({ length: n }, (_, i) => {
    const a = off + (i / n) * Math.PI * 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
  });

/* 01 · سفراء إثمار — awareness travelling out from the centre to five colleges */
const ambassadors: Layer[] = [
  {
    z: -70,
    node: svg(
      <>
        <circle cx="100" cy="100" r="88" fill="none" stroke={MINT} strokeOpacity=".14" />
        <circle
          cx="100"
          cy="100"
          r="72"
          fill="none"
          stroke={MINT}
          strokeOpacity=".2"
          strokeDasharray="1 6"
          strokeLinecap="round"
        />
      </>,
    ),
  },
  {
    z: -10,
    node: svg(
      <>
        {ring(5, 62).map(([x, y], i) => (
          <line
            key={i}
            x1="100"
            y1="100"
            x2={x}
            y2={y}
            stroke={MINT}
            strokeOpacity=".5"
            strokeDasharray="3 4"
          />
        ))}
        <polygon
          points={ring(5, 62)
            .map((p) => p.join(","))
            .join(" ")}
          fill="none"
          stroke={MINT}
          strokeOpacity=".25"
        />
      </>,
    ),
  },
  {
    z: 40,
    node: svg(
      <>
        {ring(5, 62).map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="11" fill="#0b3328" stroke={MINT} strokeOpacity=".7" />
            <circle cx={x} cy={y} r="3.5" fill={i === 0 ? GOLD : MINT} />
          </g>
        ))}
      </>,
    ),
  },
  {
    z: 90,
    node: svg(
      <>
        <circle cx="100" cy="100" r="26" fill="none" stroke={GOLD} strokeOpacity=".35" />
        <circle
          cx="100"
          cy="100"
          r="17"
          fill={GOLD}
          fillOpacity=".14"
          stroke={GOLD}
          strokeWidth="1.5"
        />
        <path
          d="M100 89 l3.2 7.3 7.8.7-5.9 5.2 1.8 7.7-6.9-4.1-6.9 4.1 1.8-7.7-5.9-5.2 7.8-.7z"
          fill={GOLD}
        />
      </>,
    ),
  },
];

/* 02 · Road to FinTech — a chip, its circuit and a coin */
const fintech: Layer[] = [
  {
    z: -70,
    node: svg(
      <>
        {Array.from({ length: 9 }, (_, r) =>
          Array.from({ length: 9 }, (_, c) => (
            <circle
              key={`${r}-${c}`}
              cx={20 + c * 20}
              cy={20 + r * 20}
              r="1.2"
              fill={MINT}
              fillOpacity=".22"
            />
          )),
        )}
      </>,
    ),
  },
  {
    z: -5,
    node: svg(
      <g
        fill="none"
        stroke={MINT}
        strokeOpacity=".45"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M70 80 H40 V50 H22" />
        <path d="M70 100 H30" />
        <path d="M70 120 H44 V152 H24" />
        <path d="M130 80 H158 V40" />
        <path d="M130 120 H168" />
        <path d="M100 70 V30 H124" />
        <path d="M100 130 V172 H76" />
        {[
          [22, 50],
          [30, 100],
          [24, 152],
          [158, 40],
          [168, 120],
          [124, 30],
          [76, 172],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3.5" fill="#0b3328" />
        ))}
      </g>,
    ),
  },
  {
    z: 45,
    node: svg(
      <>
        <rect
          x="68"
          y="68"
          width="64"
          height="64"
          rx="12"
          fill="#0b3328"
          stroke={MINT}
          strokeOpacity=".8"
          strokeWidth="1.5"
        />
        <rect
          x="80"
          y="80"
          width="40"
          height="40"
          rx="7"
          fill="none"
          stroke={MINT}
          strokeOpacity=".35"
        />
        {[0, 1, 2].map((i) => (
          <g key={i} stroke={MINT} strokeOpacity=".55" strokeWidth="1.5">
            <line x1={84 + i * 16} y1="60" x2={84 + i * 16} y2="68" />
            <line x1={84 + i * 16} y1="132" x2={84 + i * 16} y2="140" />
            <line x1="60" y1={84 + i * 16} x2="68" y2={84 + i * 16} />
            <line x1="132" y1={84 + i * 16} x2="140" y2={84 + i * 16} />
          </g>
        ))}
      </>,
    ),
  },
  {
    z: 100,
    node: svg(
      <>
        <circle cx="128" cy="128" r="22" fill="#0e3a2d" stroke={GOLD} strokeWidth="1.6" />
        <circle cx="128" cy="128" r="15" fill="none" stroke={GOLD} strokeOpacity=".45" />
        <path
          d="M121 122 h10 a4 4 0 0 1 0 8 h-8 a4 4 0 0 0 0 8 h11"
          fill="none"
          stroke={GOLD}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </>,
    ),
  },
];

/* 03 · Impact by Ethmar — exhibition booths rising into growth */
const impact: Layer[] = [
  {
    z: -70,
    node: svg(
      <g fill="none" stroke={MINT} strokeOpacity=".16">
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1="20" y1={150 + i * 9} x2="180" y2={150 + i * 9} />
        ))}
        <path d="M40 150 V64 a60 60 0 0 1 120 0 V150" strokeOpacity=".22" />
      </g>,
    ),
  },
  {
    z: -5,
    node: svg(
      <>
        {(
          [
            [44, 104, 34],
            [83, 84, 34],
            [122, 96, 34],
          ] as const
        ).map(([x, y, w], i) => (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={w}
              height={150 - y}
              rx="4"
              fill="#0b3328"
              stroke={MINT}
              strokeOpacity=".5"
            />
            <rect
              x={x + 6}
              y={y + 8}
              width={w - 12}
              height="10"
              rx="2"
              fill={MINT}
              fillOpacity=".18"
            />
          </g>
        ))}
      </>,
    ),
  },
  {
    z: 50,
    node: svg(
      <>
        {[
          [52, 132],
          [72, 116],
          [92, 124],
          [112, 98],
          [132, 106],
          [152, 78],
        ].map(([x, y], i, a) =>
          i ? (
            <line
              key={i}
              x1={a[i - 1]![0]}
              y1={a[i - 1]![1]}
              x2={x}
              y2={y}
              stroke={MINT}
              strokeWidth="2"
              strokeLinecap="round"
            />
          ) : null,
        )}
        {[
          [52, 132],
          [72, 116],
          [92, 124],
          [112, 98],
          [132, 106],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3" fill="#0b3328" stroke={MINT} strokeWidth="1.5" />
        ))}
      </>,
    ),
  },
  {
    z: 100,
    node: svg(
      <>
        <circle
          cx="152"
          cy="78"
          r="16"
          fill={GOLD}
          fillOpacity=".15"
          stroke={GOLD}
          strokeWidth="1.5"
        />
        <path
          d="M145 84 L159 70 M151 70 H159 V78"
          fill="none"
          stroke={GOLD}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>,
    ),
  },
];

/* 04 · الجلسات الحوارية — two voices in conversation */
const sessions: Layer[] = [
  {
    z: -70,
    node: svg(
      <>
        <circle cx="100" cy="100" r="84" fill="none" stroke={MINT} strokeOpacity=".14" />
        <path
          d="M30 100 a70 70 0 0 1 140 0"
          fill="none"
          stroke={MINT}
          strokeOpacity=".22"
          strokeDasharray="1 6"
          strokeLinecap="round"
        />
      </>,
    ),
  },
  {
    z: 0,
    node: svg(
      <path
        d="M38 58 h74 a14 14 0 0 1 14 14 v30 a14 14 0 0 1-14 14 h-46 l-18 16 v-16 h-10 a14 14 0 0 1-14-14 v-30 a14 14 0 0 1 14-14z"
        fill="#0b3328"
        stroke={MINT}
        strokeOpacity=".6"
        strokeWidth="1.5"
      />,
    ),
  },
  {
    z: 55,
    node: svg(
      <>
        <path
          d="M92 96 h70 a14 14 0 0 1 14 14 v28 a14 14 0 0 1-14 14 h-10 v16 l-18-16 h-42 a14 14 0 0 1-14-14 v-28 a14 14 0 0 1 14-14z"
          fill="#0e3a2d"
          stroke={GOLD}
          strokeWidth="1.6"
        />
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            cx={113 + i * 14}
            cy="124"
            r="3.4"
            fill={GOLD}
            fillOpacity={0.5 + i * 0.25}
          />
        ))}
      </>,
    ),
  },
  {
    z: 25,
    node: svg(
      <g stroke={MINT} strokeOpacity=".55" strokeWidth="2" strokeLinecap="round">
        <line x1="50" y1="80" x2="96" y2="80" />
        <line x1="50" y1="94" x2="82" y2="94" />
      </g>,
    ),
  },
];

/* 05 · الزيارات الإثرائية — a route across a financial district */
const visits: Layer[] = [
  {
    z: -70,
    node: svg(
      <g fill="none" stroke={MINT} strokeOpacity=".22">
        <rect x="30" y="70" width="22" height="86" rx="2" />
        <rect x="58" y="46" width="26" height="110" rx="2" />
        <path d="M92 156 V40 l14-14 14 14 V156" />
        <rect x="128" y="62" width="22" height="94" rx="2" />
        <rect x="156" y="88" width="18" height="68" rx="2" />
        <line x1="20" y1="156" x2="180" y2="156" />
      </g>,
    ),
  },
  {
    z: -15,
    node: svg(
      <g fill={MINT} fillOpacity=".25">
        {[46, 58, 70, 82, 94, 106, 118, 130].map((y) => (
          <g key={y}>
            <rect x="64" y={y + 4} width="4" height="5" />
            <rect x="74" y={y + 4} width="4" height="5" />
            {y > 60 && <rect x="134" y={y + 6} width="4" height="5" />}
            {y > 60 && <rect x="142" y={y + 6} width="4" height="5" />}
          </g>
        ))}
      </g>,
    ),
  },
  {
    z: 45,
    node: svg(
      <>
        <path
          d="M26 176 C 60 150, 70 186, 100 166 S 150 150, 170 128"
          fill="none"
          stroke={MINT}
          strokeWidth="2"
          strokeDasharray="5 6"
          strokeLinecap="round"
        />
        <circle cx="26" cy="176" r="5" fill="#0b3328" stroke={MINT} strokeWidth="1.5" />
        <circle cx="100" cy="166" r="4" fill={MINT} />
      </>,
    ),
  },
  {
    z: 100,
    node: svg(
      <>
        <path
          d="M170 84 a18 18 0 0 1 18 18 c0 14-18 30-18 30 s-18-16-18-30 a18 18 0 0 1 18-18z"
          fill="#0e3a2d"
          stroke={GOLD}
          strokeWidth="1.6"
        />
        <circle cx="170" cy="102" r="6" fill={GOLD} />
      </>,
    ),
  },
];

const ART: Record<string, Layer[]> = { ambassadors, fintech, impact, sessions, visits };

/** A tilting 3D plate holding the project's motif and an extruded number. */
export function ProjectArt({
  id,
  num,
  className,
  interactive = true,
  compact = false,
  label,
}: {
  id: string;
  num: string;
  label?: string;
  className?: string;
  interactive?: boolean;
  compact?: boolean;
}) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  // rests at a slight angle so the depth reads even before the pointer arrives
  const rx = useSpring(useTransform(py, [-0.5, 0, 0.5], [16, 7, -10]), {
    stiffness: 140,
    damping: 18,
  });
  const ry = useSpring(useTransform(px, [-0.5, 0, 0.5], [-24, -10, 14]), {
    stiffness: 140,
    damping: 18,
  });
  const glareX = useTransform(px, [-0.5, 0.5], ["20%", "80%"]);
  const glareY = useTransform(py, [-0.5, 0.5], ["10%", "90%"]);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgb(246 245 239 / 0.10), transparent 55%)`;
  const tilt = !reduce;
  const track = interactive && !reduce;

  function move(e: PointerEvent<HTMLDivElement>) {
    if (!track || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  }
  function leave() {
    px.set(0);
    py.set(0);
  }

  const layers = ART[id] ?? ambassadors;

  return (
    <div
      className={cn("relative [perspective:1100px]", className)}
      onPointerMove={move}
      onPointerLeave={leave}
      aria-hidden
    >
      <motion.div
        style={tilt ? { rotateX: rx, rotateY: ry } : {}}
        className="relative h-full w-full [transform-style:preserve-3d]"
      >
        {/* the plate — pushed back a little (and scaled to keep its size) so every
            motif plane sorts cleanly in front of it */}
        <div
          style={{ transform: "translateZ(-40px) scale(1.036)" }}
          className="absolute inset-0 overflow-hidden rounded-[2rem] border border-mint/15 bg-[radial-gradient(120%_90%_at_70%_15%,#0f4535_0%,#08291f_55%,#04211a_100%)] shadow-[0_40px_80px_-40px_rgb(0_0_0/0.8),inset_0_1px_0_rgb(246_245_239/0.06)]"
        >
          <div className="absolute inset-0 bg-[linear-gradient(rgb(200_222_211/0.04)_1px,transparent_1px),linear-gradient(90deg,rgb(200_222_211/0.04)_1px,transparent_1px)] bg-[size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
          {track && <motion.div className="absolute inset-0" style={{ background: glare }} />}
        </div>

        {/* extruded number: stacked copies, like a cut-out letter block */}
        <div
          className={cn(
            "absolute start-6 top-5 font-display font-black leading-none [transform-style:preserve-3d]",
            compact ? "text-5xl" : "text-7xl md:text-8xl",
          )}
          style={{ transform: "translateZ(30px)" }}
        >
          {[6, 4, 2].map((d) => (
            <span
              key={d}
              className="absolute inset-0 text-transparent [-webkit-text-stroke:1px_rgb(200_222_211/0.18)]"
              style={{ transform: `translateZ(${-d * 2}px)` }}
            >
              {num}
            </span>
          ))}
          <span className="relative bg-gradient-to-b from-ivory/90 to-mint/40 bg-clip-text text-transparent">
            {num}
          </span>
        </div>

        {/* the motif, plane by plane (all in front of the plate) */}
        <div className="absolute inset-[9%] [transform-style:preserve-3d]">
          {layers.map((l, i) => (
            <div
              key={i}
              className="absolute inset-0"
              style={{ transform: `translateZ(${(l.z + 80) * 0.7}px)` }}
            >
              {l.node}
            </div>
          ))}
        </div>

        {label && (
          <div
            className="absolute bottom-5 start-6 flex items-center gap-2 text-xs font-bold text-mint/60"
            style={{ transform: "translateZ(20px)" }}
          >
            <span className="size-1.5 rotate-45 bg-copper" />
            {label}
          </div>
        )}

        {/* floor shadow */}
        <div
          className="absolute inset-x-[18%] -bottom-6 h-8 rounded-[50%] bg-black/50 blur-xl"
          style={{ transform: "translateZ(-80px)" }}
        />
      </motion.div>
    </div>
  );
}
