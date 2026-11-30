/**
 * Juno "Trying to survive": cleaner network section (replaces original frames 194-518).
 * The hub stays exactly where the original put it; two role cards hang off it. Junior's tasks move over to
 * Senior when the junior role is vacant, and Senior's workload climbs to overloaded.
 * Frame 0 here = frame 194 of the original video (3.217 s). Times below are in ORIGINAL video seconds.
 */
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";

loadFont({ family: "Satoshi", url: staticFile("fonts/Satoshi-Bold.woff2"), weight: "700" });
loadFont({ family: "Satoshi", url: staticFile("fonts/Satoshi-Medium.woff2"), weight: "500" });

const SANS = "Satoshi, sans-serif";
const GREEN = "rgb(28,228,154)";
const PALE = "rgb(179,246,202)";
const RED = "rgb(254,128,128)";
const GREY = "rgb(171,174,173)";
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const IO = Easing.bezier(0.42, 0, 0.18, 1);

const HUB = { x: 540, y: 960, r: 72 };
const CARD = { w: 360, h: 236, y: 1120 };
const JX = 150;
const SX = 570;
const PAD = 28;
const CHIP = 44;
const CHIP_GAP = 10;
const CHIP_Y = 104;
const chipX = (cardX: number, i: number) => cardX + PAD + i * (CHIP + CHIP_GAP);

const p = (t: number, a: number, b: number, e = OUT) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: number[], b: number[], q: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * q)).join(",")})`;

const Person: React.FC<{ c: string }> = ({ c }) => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill={c}>
    <circle cx="12" cy="7.5" r="4" />
    <path d="M4 20.5c0-4.4 3.6-7.5 8-7.5s8 3.1 8 7.5z" />
  </svg>
);

const Chip: React.FC<{ x: number; y: number; q: number; tint: string; scale?: number }> = ({ x, y, q, tint, scale = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: CHIP,
      height: CHIP,
      borderRadius: 11,
      background: "rgb(52,54,54)",
      border: `1.5px solid ${tint}`,
      boxSizing: "border-box",
      opacity: q,
      transform: `scale(${(0.6 + 0.4 * q) * scale})`,
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      gap: 5,
      padding: "0 10px",
    }}
  >
    <div style={{ height: 3, borderRadius: 2, background: tint, opacity: 0.9 }} />
    <div style={{ height: 3, width: "70%", borderRadius: 2, background: tint, opacity: 0.55 }} />
    <div style={{ height: 3, width: "85%", borderRadius: 2, background: tint, opacity: 0.55 }} />
  </div>
);

export const JunoRoles: React.FC = () => {
  const f = useCurrentFrame();
  const t = (f + 193) / 60; // original video seconds

  const lines = p(t, 3.25, 3.75, IO);
  // centre the whole group (hub top 888 .. card bottom 1356) on the frame: everything glides up 162 px
  const lift = 162 * p(t, 3.22, 3.85, IO);
  const jIn = p(t, 3.45, 4.0);
  const sIn = p(t, 3.6, 4.15);
  const chipsIn = (i: number) => p(t, 3.9 + i * 0.07, 4.25 + i * 0.07);

  // junior role becomes vacant, its three tasks move to senior
  const vacant = p(t, 4.35, 4.8, IO);
  const move = (i: number) => p(t, 4.55 + i * 0.14, 5.05 + i * 0.14, IO);
  // senior workload climbs, then tips into overload (red) like the original's stress ring
  const load = interpolate(t, [3.95, 4.4, 4.7, 4.84, 4.98, 5.12, 5.4], [0, 45, 45, 63, 81, 100, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: IO,
  });
  const over = p(t, 5.15, 5.45, IO);
  const pulse = over * (0.5 + 0.5 * Math.sin((t - 5.3) * 5.5));
  const jLoad = 60 * (1 - vacant);

  const card = (x: number, q: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
    position: "absolute",
    left: x,
    top: CARD.y,
    width: CARD.w,
    height: CARD.h,
    borderRadius: 26,
    boxSizing: "border-box",
    background: "linear-gradient(160deg, rgb(46,48,48), rgb(36,38,38))",
    border: "1.5px solid rgba(255,255,255,0.08)",
    boxShadow: "0 24px 50px rgba(0,0,0,0.45)",
    opacity: q,
    transform: `translateY(${(1 - q) * 30}px) scale(${0.94 + 0.06 * q})`,
    filter: q < 0.999 ? `blur(${(1 - q) * 10}px)` : undefined,
    ...extra,
  });

  const bar = (val: number, col: string) => (
    <>
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 174, display: "flex", justifyContent: "space-between", fontFamily: SANS, fontWeight: 700, fontSize: 16, letterSpacing: 2.6, color: GREY }}>
        <span>WORKLOAD</span>
        <span style={{ color: col }}>{Math.round(val)}%</span>
      </div>
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 202, height: 10, borderRadius: 5, background: "rgb(58,60,60)" }}>
        <div style={{ width: `${val}%`, height: "100%", borderRadius: 5, background: col, boxShadow: `0 0 12px ${col}` }} />
      </div>
    </>
  );

  const seniorCol = mix([28, 228, 154], [254, 128, 128], over);

  return (
    <AbsoluteFill style={{ background: "rgb(30,30,30)" }}>
      <Img src={staticFile("juno/plate.png")} style={{ position: "absolute", width: 1080, height: 1920 }} />
      <AbsoluteFill style={{ transform: `translateY(${-lift}px)` }}>
      <Img src={staticFile("juno/hub.png")} style={{ position: "absolute", left: 400, top: 820, width: 280, height: 280 }} />

      {/* connectors: hub -> junction -> both cards */}
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        {[JX + CARD.w / 2, SX + CARD.w / 2].map((cx, i) => (
          <path
            key={i}
            d={`M ${HUB.x} ${HUB.y + HUB.r} L ${HUB.x} 1070 Q ${HUB.x} 1084 ${HUB.x + (cx > HUB.x ? 14 : -14)} 1084 L ${cx + (cx > HUB.x ? -14 : 14)} 1084 Q ${cx} 1084 ${cx} 1098 L ${cx} ${CARD.y}`}
            fill="none"
            stroke={i === 0 ? mix([36, 127, 97], [70, 72, 72], vacant) : mix([36, 127, 97], [150, 80, 80], over)}
            strokeWidth={3}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={`${lines} 1`}
            strokeDashoffset={0}
          />
        ))}
      </svg>

      {/* JUNIOR */}
      <div style={card(JX, jIn, { opacity: jIn * (1 - 0.45 * vacant) })}>
        <div style={{ position: "absolute", left: PAD, top: 26, width: 56, height: 56, borderRadius: "50%", boxSizing: "border-box", border: `2.5px dashed rgba(171,174,173,${vacant})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", inset: -2.5, borderRadius: "50%", background: GREEN, opacity: 1 - vacant, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Person c="rgb(20,60,45)" />
          </div>
        </div>
        <div style={{ position: "absolute", left: 100, top: 40, fontFamily: SANS, fontWeight: 700, fontSize: 26, letterSpacing: 3.5, color: "rgb(230,232,231)" }}>JUNIOR</div>
        <div style={{ position: "absolute", right: 22, top: -15, padding: "6px 12px", borderRadius: 14, background: "rgb(40,42,42)", border: `1.5px solid ${GREY}`, fontFamily: SANS, fontWeight: 700, fontSize: 14, letterSpacing: 2.4, color: GREY, opacity: vacant, transform: `scale(${0.8 + 0.2 * vacant})` }}>VACANT</div>
        {bar(jLoad, GREEN)}
      </div>

      {/* SENIOR */}
      <div style={card(SX, sIn, { borderColor: `rgba(254,128,128,${0.75 * over})`, boxShadow: `0 24px 50px rgba(0,0,0,0.45), 0 0 ${30 * pulse}px rgba(254,128,128,${0.35 * over})` })}>
        <div style={{ position: "absolute", left: PAD, top: 26, width: 56, height: 56, borderRadius: "50%", background: PALE, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 0 ${3 + 3 * pulse}px rgba(254,128,128,${0.8 * over})` }}>
          <Person c="rgb(30,80,60)" />
        </div>
        <div style={{ position: "absolute", left: 100, top: 40, fontFamily: SANS, fontWeight: 700, fontSize: 26, letterSpacing: 3.5, color: "rgb(230,232,231)" }}>SENIOR</div>
        <div style={{ position: "absolute", right: 22, top: -15, padding: "6px 12px", borderRadius: 14, background: RED, fontFamily: SANS, fontWeight: 700, fontSize: 14, letterSpacing: 2.4, color: "rgb(60,20,20)", opacity: over, transform: `scale(${0.8 + 0.2 * over})` }}>OVERLOADED</div>
        {bar(load, seniorCol)}
      </div>

      {/* senior's own two tasks */}
      {[0, 1].map((i) => (
        <Chip key={`s${i}`} x={chipX(SX, i)} y={CARD.y + CHIP_Y} q={Math.min(sIn, chipsIn(i + 3))} tint={seniorCol} />
      ))}
      {/* junior's three tasks, flying over to senior */}
      {[0, 1, 2].map((i) => {
        const m = move(i);
        const x0 = chipX(JX, i);
        const x1 = chipX(SX, i + 2);
        const y = CARD.y + CHIP_Y - Math.sin(Math.PI * m) * 70;
        const tint = m < 1 ? mix([28, 228, 154], [254, 128, 128], over * m) : seniorCol;
        return <Chip key={`j${i}`} x={x0 + (x1 - x0) * m} y={y} q={Math.min(jIn, chipsIn(i))} tint={tint} scale={1 + 0.12 * Math.sin(Math.PI * m)} />;
      })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
