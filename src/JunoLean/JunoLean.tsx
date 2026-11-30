/**
 * Juno "Trying to survive", lean version (Hick's Law): one focal point per beat, glanceable text only.
 *   0.2  Documents card: W-2 received, 1099 and K-1 missing (the red icons are the focus)
 *   1.4  E-filing card: three returns, each bounces back (red)
 *   2.5  card collapses into the Juno mark
 *   3.2  mark lifts, Junior and Senior appear; Junior leaves, Senior's load ring fills and turns red
 * Same timing and frame size as the original (1080x1920, 60 fps, 518 frames).
 */
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";

loadFont({ family: "Satoshi", url: staticFile("fonts/Satoshi-Bold.woff2"), weight: "700" });

const SANS = "Satoshi, sans-serif";
const G = [28, 228, 154];
const R = [254, 128, 128];
const rgb = (c: number[], a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const mix = (a: number[], b: number[], q: number) => a.map((v, i) => v + (b[i] - v) * q);
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const IO = Easing.bezier(0.42, 0, 0.18, 1);
const p = (t: number, a: number, b: number, e = OUT) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

const CARD = { w: 600, h: 468, cx: 540, cy: 960 };
const ROW_H = 96;
const ROW_GAP = 16;
const HEAD_H = 100;

type Status = "ok" | "miss" | "wait";
const StatusIcon: React.FC<{ s: Status; q: number; pop: number }> = ({ s, q, pop }) => {
  const sc = 0.4 + 0.6 * pop;
  if (s === "ok")
    return (
      <svg width="52" height="52" viewBox="0 0 24 24" style={{ opacity: q, transform: `scale(${sc})` }}>
        <circle cx="12" cy="12" r="11" fill={rgb(G)} />
        <path d="M7 12.5l3.3 3.3L17 9" fill="none" stroke="rgb(20,40,32)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (s === "miss")
    return (
      <svg width="52" height="52" viewBox="0 0 24 24" style={{ opacity: q, transform: `scale(${sc})` }}>
        <circle cx="12" cy="12" r="11" fill={rgb(R)} />
        <path d="M8.3 8.3l7.4 7.4M15.7 8.3l-7.4 7.4" fill="none" stroke="rgb(60,20,20)" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    );
  return (
    <svg width="52" height="52" viewBox="0 0 24 24" style={{ opacity: q }}>
      <circle cx="12" cy="12" r="9.5" fill="none" stroke="rgba(171,174,173,0.6)" strokeWidth="2.2" />
    </svg>
  );
};

const Rows: React.FC<{ items: { name: string; s: Status; at: number }[]; t: number; inAt: number; q: number; dy: number; fps: number }> = ({ items, t, inAt, q, dy, fps }) => (
  <div style={{ position: "absolute", left: 32, right: 32, top: HEAD_H + 24, opacity: q, transform: `translateY(${dy}px)` }}>
    {items.map((it, i) => {
      const rowIn = p(t, inAt + i * 0.08, inAt + 0.45 + i * 0.08);
      const hit = t >= it.at;
      const pop = spring({ frame: Math.max(0, (t - it.at) * fps), fps, config: { damping: 13, stiffness: 190 } });
      const red = it.s === "miss" && hit ? p(t, it.at, it.at + 0.3) : 0;
      return (
        <div
          key={it.name}
          style={{
            height: ROW_H,
            marginBottom: ROW_GAP,
            borderRadius: 20,
            boxSizing: "border-box",
            padding: "0 26px 0 32px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: `rgba(${Math.round(46 + 30 * red)},${Math.round(48 - 6 * red)},${Math.round(48 - 4 * red)},1)`,
            border: `2px solid ${rgb(R, 0.55 * red)}`,
            opacity: rowIn,
            transform: `translateY(${(1 - rowIn) * 18}px)`,
          }}
        >
          <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, color: "rgb(236,238,237)" }}>{it.name}</span>
          <StatusIcon s={hit ? it.s : "wait"} q={rowIn} pop={hit ? pop : 1} />
        </div>
      );
    })}
  </div>
);

const Person: React.FC<{ c: string }> = ({ c }) => (
  <svg width="54" height="54" viewBox="0 0 24 24" fill={c}>
    <circle cx="12" cy="7.5" r="4" />
    <path d="M4 20.5c0-4.4 3.6-7.5 8-7.5s8 3.1 8 7.5z" />
  </svg>
);

export const JunoLean: React.FC = () => {
  const f = useCurrentFrame();
  const fps = 60;
  const t = f / fps;

  // ---- card
  const cardIn = p(t, 0.15, 0.65);
  const swap = p(t, 1.38, 1.62, IO);
  const contentOut = p(t, 2.42, 2.6, IO);
  const shrink = p(t, 2.52, 3.02, IO);
  const toMark = p(t, 2.95, 3.2, IO);
  const w = interpolate(shrink, [0, 1], [CARD.w, 144]);
  const h = interpolate(shrink, [0, 1], [CARD.h, 144]);
  const rad = interpolate(shrink, [0, 1], [34, 40]) + 32 * toMark;

  // ---- roles
  const lift = 120 * p(t, 3.2, 3.75, IO);
  const HUB_Y = 960 - lift;
  const lines = p(t, 3.3, 3.8, IO);
  const jIn = p(t, 3.45, 3.95);
  const sIn = p(t, 3.6, 4.1);
  const gone = p(t, 4.3, 4.75, IO);
  const load = interpolate(t, [3.9, 4.3, 4.55, 5.15], [0, 0.45, 0.45, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: IO });
  const over = p(t, 5.1, 5.4, IO);
  const pulse = over * (0.5 + 0.5 * Math.sin((t - 5.3) * 5.5));
  const ringCol = mix(G, R, over);

  const NODE_Y = 1050;
  const JX = 380;
  const SX = 700;
  const NR = 56;

  return (
    <AbsoluteFill style={{ background: "rgb(30,30,30)" }}>
      <Img src={staticFile("juno/plate.png")} style={{ position: "absolute", width: 1080, height: 1920 }} />

      {/* card -> mark */}
      {toMark < 1 ? (
        <div
          style={{
            position: "absolute",
            left: CARD.cx - w / 2,
            top: CARD.cy - h / 2,
            width: w,
            height: h,
            borderRadius: rad,
            overflow: "hidden",
            background: "rgb(42,44,44)",
            border: "1.5px solid rgba(255,255,255,0.08)",
            boxShadow: "0 30px 60px rgba(0,0,0,0.45)",
            opacity: cardIn * (1 - toMark),
            transform: `scale(${0.94 + 0.06 * cardIn})`,
            filter: cardIn < 0.999 ? `blur(${(1 - cardIn) * 10}px)` : undefined,
          }}
        >
          <div style={{ opacity: 1 - contentOut }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: HEAD_H, background: rgb(G), display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ position: "absolute", fontFamily: SANS, fontWeight: 700, fontSize: 40, color: "rgb(18,40,32)", opacity: 1 - swap, transform: `translateY(${-swap * 20}px)` }}>Documents</span>
              <span style={{ position: "absolute", fontFamily: SANS, fontWeight: 700, fontSize: 40, color: "rgb(18,40,32)", opacity: swap, transform: `translateY(${(1 - swap) * 20}px)` }}>E-filing</span>
            </div>
            <Rows
              t={t}
              fps={fps}
              inAt={0.32}
              q={1 - swap}
              dy={-swap * 30}
              items={[
                { name: "W-2", s: "ok", at: 0.72 },
                { name: "1099", s: "miss", at: 0.88 },
                { name: "K-1", s: "miss", at: 1.04 },
              ]}
            />
            {swap > 0 ? (
              <Rows
                t={t}
                fps={fps}
                inAt={1.5}
                q={swap}
                dy={(1 - swap) * 30}
                items={[
                  { name: "1040", s: "miss", at: 1.9 },
                  { name: "1120-S", s: "miss", at: 2.05 },
                  { name: "1065", s: "miss", at: 2.2 },
                ]}
              />
            ) : null}
          </div>
        </div>
      ) : null}

      {/* connectors */}
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        {[JX, SX].map((x, i) => {
          const y0 = HUB_Y + 72;
          const d = `M 540 ${y0} C 540 ${y0 + 60}, ${x} ${NODE_Y - NR - 70}, ${x} ${NODE_Y - NR - 6}`;
          const col = i === 0 ? rgb(mix([36, 127, 97], [70, 72, 72], gone)) : rgb(mix([36, 127, 97], [150, 80, 80], over));
          if (lines < 0.002) return null;
          return <path key={i} d={d} fill="none" stroke={col} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={`${lines} 1`} />;
        })}
      </svg>

      {/* the Juno mark */}
      <Img src={staticFile("juno/hub.png")} style={{ position: "absolute", left: 400, top: 820 - lift, width: 280, height: 280, opacity: toMark }} />

      {/* Junior */}
      <div style={{ position: "absolute", left: JX - NR, top: NODE_Y - NR, width: NR * 2, height: NR * 2, opacity: jIn, transform: `scale(${0.8 + 0.2 * jIn})` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `3px dashed rgba(171,174,173,${0.8 * gone})`, boxSizing: "border-box" }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: rgb(G), opacity: 1 - gone, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - 0.2 * gone})` }}>
          <Person c="rgb(18,58,43)" />
        </div>
      </div>
      <div style={{ position: "absolute", left: JX - 150, width: 300, top: NODE_Y + NR + 22, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 40, color: `rgba(236,238,237,${jIn * (1 - 0.6 * gone)})` }}>Junior</div>

      {/* Senior: the focal point is the load ring */}
      <div style={{ position: "absolute", left: SX - NR, top: NODE_Y - NR, width: NR * 2, height: NR * 2, opacity: sIn, transform: `scale(${0.8 + 0.2 * sIn})` }}>
        <svg style={{ position: "absolute", left: -18, top: -18, overflow: "visible" }} width={NR * 2 + 36} height={NR * 2 + 36}>
          <circle cx={NR + 18} cy={NR + 18} r={NR + 12} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={8} />
          <circle
            cx={NR + 18}
            cy={NR + 18}
            r={NR + 12}
            fill="none"
            stroke={rgb(ringCol)}
            strokeWidth={8}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={`${load} 1`}
            transform={`rotate(-90 ${NR + 18} ${NR + 18})`}
            style={{ filter: `drop-shadow(0 0 ${6 + 10 * pulse}px ${rgb(ringCol, 0.7)})` }}
          />
        </svg>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "rgb(179,246,202)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Person c="rgb(30,80,60)" />
        </div>
      </div>
      <div style={{ position: "absolute", left: SX - 150, width: 300, top: NODE_Y + NR + 22, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 40, color: `rgba(236,238,237,${sIn})` }}>Senior</div>
    </AbsoluteFill>
  );
};
