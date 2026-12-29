import { useEffect, useRef } from "react";
import gsap from "gsap";
import { playTick } from "../utils/sound";

const WEDGE_SHADES = [
  "#16161a",
  "#1f1f25",
  "#19191f",
  "#24242c",
  "#17171c",
  "#282831",
];

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeWedge(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return [
    "M",
    cx,
    cy,
    "L",
    start.x,
    start.y,
    "A",
    r,
    r,
    0,
    largeArcFlag,
    0,
    end.x,
    end.y,
    "Z",
  ].join(" ");
}

export function computeWedgeAngles(options) {
  if (options.length === 0) return [];
  const totalWeight = options.reduce((sum, opt) => sum + (opt.weight || 1), 0);
  let current = 0;

  return options.map((opt) => {
    const sweep = ((opt.weight || 1) / totalWeight) * 360;
    const startAngle = current;
    const endAngle = current + sweep;
    current = endAngle;
    return {
      ...opt,
      startAngle,
      endAngle,
      midAngle: startAngle + sweep / 2,
      sweep,
    };
  });
}

function findWedgeIndexAtAngle(wedges, pointerDeg) {
  for (let i = 0; i < wedges.length; i++) {
    if (pointerDeg >= wedges[i].startAngle && pointerDeg < wedges[i].endAngle) {
      return i;
    }
  }
  return 0;
}

export default function Wheel({
  options,
  rotation,
  spinId,
  isSpinning,
  highlightedWinner,
  muted,
  onSpinComplete,
  onWheelClick,
}) {
  const discRef = useRef(null);
  const pointerRef = useRef(null);
  const lastWedgeRef = useRef(-1);
  const mutedRef = useRef(muted);
  const onSpinCompleteRef = useRef(onSpinComplete);

  mutedRef.current = muted;
  onSpinCompleteRef.current = onSpinComplete;

  const wedges = computeWedgeAngles(options);
  const size = 420;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 204;

  // 3-Phase GSAP Timeline: Anticipation (-14°) -> Visible Deceleration (4.3s) -> Micro-Overshoot & Settle
  useEffect(() => {
    if (!discRef.current) return;

    if (!isSpinning || spinId === 0) {
      gsap.set(discRef.current, { rotation });
      return;
    }

    const startRot = Number(gsap.getProperty(discRef.current, "rotation")) || 0;
    const overshootDeg = 4.5;

    // Initialize current wedge so we don't fire a false tick on frame 0
    const startPointerDeg = ((360 - (startRot % 360)) + 360) % 360;
    lastWedgeRef.current = findWedgeIndexAtAngle(wedges, startPointerDeg);

    const checkWedgeTick = () => {
      if (!discRef.current || wedges.length <= 1) return;
      const currentRot = Number(gsap.getProperty(discRef.current, "rotation")) || 0;
      const pointerDeg = ((360 - (currentRot % 360)) + 360) % 360;
      const wedgeIdx = findWedgeIndexAtAngle(wedges, pointerDeg);

      if (wedgeIdx !== lastWedgeRef.current) {
        lastWedgeRef.current = wedgeIdx;
        playTick(mutedRef.current);

        if (pointerRef.current) {
          gsap.fromTo(
            pointerRef.current,
            { rotation: -24 },
            {
              rotation: 0,
              duration: 0.24,
              ease: "elastic.out(1.2, 0.4)",
              overwrite: "auto",
            }
          );
        }
      }
    };

    const tl = gsap.timeline({
      onComplete: () => {
        onSpinCompleteRef.current?.();
      },
    });

    // Phase 1: Heavy wheel anticipation pull-back (-14°)
    tl.to(discRef.current, {
      rotation: startRot - 14,
      duration: 0.36,
      ease: "power2.inOut",
      force3D: true,
    });

    // Phase 2: Smooth visible spin + natural friction deceleration to target + overshoot
    tl.to(discRef.current, {
      rotation: rotation + overshootDeg,
      duration: 4.35,
      ease: "power3.out",
      force3D: true,
      onUpdate: checkWedgeTick,
    });

    // Phase 3: Subtle physical settle back onto the exact winning spot
    tl.to(discRef.current, {
      rotation,
      duration: 0.42,
      ease: "back.out(2.4)",
      force3D: true,
    });

    return () => {
      tl.kill();
    };
  }, [spinId]);

  return (
    <div
      className={`wheel-wrapper ${!isSpinning ? "wheel-clickable" : ""}`}
      onClick={() => {
        if (!isSpinning && onWheelClick) onWheelClick();
      }}
      title={!isSpinning ? "Click wheel to view all options" : undefined}
    >
      {/* Flat Minimal Top Pointer */}
      <div className="wheel-pointer" ref={pointerRef}>
        <svg width="24" height="28" viewBox="0 0 22 26" fill="none">
          <path
            d="M11 24L2 3C1.5 1.8 2.4 0.5 3.7 0.5H18.3C19.6 0.5 20.5 1.8 20 3L11 24Z"
            fill="var(--accent)"
            stroke="#09090B"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* Pure Flat 2D Wheel Disc */}
      <div className="wheel-ring">
        <div ref={discRef} className="wheel-disc">
          <svg viewBox={`0 0 ${size} ${size}`} className="wheel-svg">
            {wedges.length === 1 ? (
              <g>
                <circle
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill="var(--accent)"
                  stroke="#09090B"
                  strokeWidth="2"
                />
                <text
                  x={cx}
                  y={cy - 64}
                  fill="var(--accent-ink)"
                  fontSize="24"
                  fontWeight="600"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  style={{
                    fontFamily: "var(--font-display)",
                    letterSpacing: "0.01em",
                    userSelect: "none",
                  }}
                >
                  {wedges[0].name}
                </text>
              </g>
            ) : (
              wedges.map((wedge, i) => {
                const isWinner =
                  !isSpinning &&
                  highlightedWinner &&
                  wedge.name === highlightedWinner;
                const fill = isWinner
                  ? "var(--accent)"
                  : WEDGE_SHADES[i % WEDGE_SHADES.length];
                const textColor = isWinner ? "var(--accent-ink)" : "#F4F4F6";
                const labelPos = polarToCartesian(
                  cx,
                  cy,
                  radius * 0.6,
                  wedge.midAngle
                );

                return (
                  <g key={wedge.id || `${wedge.name}-${i}`}>
                    <path
                      d={describeWedge(
                        cx,
                        cy,
                        radius,
                        wedge.startAngle,
                        wedge.endAngle
                      )}
                      fill={fill}
                      stroke="#09090B"
                      strokeWidth="2.5"
                      style={{ transition: "fill 260ms ease" }}
                    />
                    <text
                      x={labelPos.x}
                      y={labelPos.y}
                      fill={textColor}
                      fontSize={
                        options.length > 6 ? "15" : options.length > 4 ? "17" : "20"
                      }
                      fontWeight="600"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${wedge.midAngle}, ${labelPos.x}, ${labelPos.y})`}
                      style={{
                        fontFamily: "var(--font-display)",
                        letterSpacing: "0.015em",
                        userSelect: "none",
                      }}
                    >
                      {wedge.name.length > 15
                        ? `${wedge.name.slice(0, 14)}…`
                        : wedge.name}
                    </text>
                  </g>
                );
              })
            )}
          </svg>
        </div>
      </div>

      {/* Flat Center Cap */}
      <div className="wheel-center-cap">
        <div className="wheel-center-dot" />
      </div>
    </div>
  );
}
