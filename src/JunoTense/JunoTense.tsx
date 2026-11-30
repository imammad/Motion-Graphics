/**
 * Juno "Trying to survive" — mood: TENSE (mounting pressure).
 * Structure follows the mood: tilted cards on a diagonal, the E-filing card overlapping the Documents card,
 * which recedes (smaller, blurred). The roles become one diagonal chain, Juno mark -> small Junior -> large
 * Senior low on the right (the dominant element); when Junior empties, the line runs straight through to
 * Senior, whose ring fills and turns red. A slow camera push tightens the frame throughout.
 * Texture (tense -> gritty grain, one family, two layers): a large scuffed mottle on the background only, and
 * fine animated film grain over the frame, quieter in the centre so labels and the focal point stay clean.
 * Same timing and size as the original (1080x1920, 60 fps, 518 frames). No elements added vs the lean cut.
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
const lerp = (a: number, b: number, q: number) => a + (b - a) * q;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const IO = Easing.bezier(0.42, 0, 0.18, 1);
const p = (t: number, a: number, b: number, e = OUT) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

const ROW_H = 96;
const ROW_GAP = 16;
const HEAD_H = 100;
const CW = 640;
const CH = HEAD_H + 24 + 3 * ROW_H + 2 * ROW_GAP + 24;

type Status = "ok" | "miss" | "wait";
type Item = { name: string; s: Status; at: number };

const StatusIcon: React.FC<{ s: Status; q: number; pop: number }> = ({ s, q, pop }) => {
  const sc = 0.4 + 0.6 * pop;
  if (s === "wait")
    return (
      <svg width="52" height="52" viewBox="0 0 24 24" style={{ opacity: q }}>
        <circle cx="12" cy="12" r="9.5" fill="none" stroke="rgba(171,174,173,0.6)" strokeWidth="2.2" />
      </svg>
    );
  const ok = s === "ok";
  return (
    <svg width="52" height="52" viewBox="0 0 24 24" style={{ opacity: q, transform: `scale(${sc})` }}>
      <circle cx="12" cy="12" r="11" fill={rgb(ok ? G : R)} />
      {ok ? (
        <path d="M7 12.5l3.3 3.3L17 9" fill="none" stroke="rgb(20,40,32)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M8.3 8.3l7.4 7.4M15.7 8.3l-7.4 7.4" fill="none" stroke="rgb(60,20,20)" strokeWidth="2.6" strokeLinecap="round" />
      )}
    </svg>
  );
};

const Card: React.FC<{
  t: number; title: string; items: Item[]; inAt: number;
  x: number; y: number; rot: number; scale: number; blur: number; opacity: number; content: number;
  w?: number; h?: number; radius?: number;
}> = ({ t, title, items, inAt, x, y, rot, scale, blur, opacity, content, w = CW, h = CH, radius = 34 }) => (
  <div
    style={{
      position: "absolute",
      left: x - w / 2,
      top: y - h / 2,
      width: w,
      height: h,
      borderRadius: radius,
      overflow: "hidden",
      background: "rgb(42,44,44)",
      border: "1.5px solid rgba(255,255,255,0.08)",
      boxShadow: "0 40px 80px rgba(0,0,0,0.55)",
      opacity,
      transform: `rotate(${rot}deg) scale(${scale})`,
      filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
    }}
  >
    <div style={{ opacity: content }}>
      <div style={{ height: HEAD_H, background: rgb(G), display: "flex", alignItems: "center", paddingLeft: 36 }}>
        <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 42, color: "rgb(18,40,32)" }}>{title}</span>
      </div>
      <div style={{ position: "absolute", left: 32, right: 32, top: HEAD_H + 24 }}>
        {items.map((it, i) => {
          const rowIn = p(t, inAt + i * 0.08, inAt + 0.45 + i * 0.08);
          const hit = t >= it.at;
          const pop = spring({ frame: Math.max(0, (t - it.at) * 60), fps: 60, config: { damping: 13, stiffness: 190 } });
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
                background: `rgb(${Math.round(46 + 30 * red)},${Math.round(48 - 6 * red)},${Math.round(48 - 4 * red)})`,
                border: `2px solid ${rgb(R, 0.55 * red)}`,
                opacity: rowIn,
                transform: `translateY(${(1 - rowIn) * 18}px)`,
              }}
            >
              <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, color: "rgb(236,238,237)" }}>{it.name}</span>
              <StatusIcon s={hit ? it.s : "wait"} q={rowIn} pop={hit ? pop : 1} />
            </div>
          );
        })}
      </div>
    </div>
  </div>
);

const Person: React.FC<{ c: string; s: number }> = ({ c, s }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill={c}>
    <circle cx="12" cy="7.5" r="4" />
    <path d="M4 20.5c0-4.4 3.6-7.5 8-7.5s8 3.1 8 7.5z" />
  </svg>
);

export const JunoTense: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 60;

  // slow push: the frame tightens the whole time
  const push = 1 + 0.06 * p(t, 0, 8.63, Easing.bezier(0.3, 0, 0.7, 1));

  // ---- Documents card: enters up the diagonal from lower-left, then recedes behind E-filing
  const dIn = p(t, 0.12, 0.7);
  const recede = p(t, 1.35, 1.85, IO);
  const dGone = p(t, 2.4, 2.75, IO);
  const docs = {
    x: lerp(330, 430, dIn) - 70 * recede,
    y: lerp(1060, 860, dIn) - 90 * recede,
    rot: lerp(-12, -8, dIn) - 3 * recede,
    scale: lerp(0.92, 1, dIn) * (1 - 0.14 * recede),
    blur: (1 - dIn) * 10 + 5 * recede,
    opacity: dIn * (1 - 0.45 * recede) * (1 - dGone),
  };

  // ---- E-filing card: slides in from lower-right on the same diagonal, overlapping, in front
  const eIn = p(t, 1.35, 1.9);
  const contentOut = p(t, 2.42, 2.6, IO);
  const shrink = p(t, 2.52, 3.02, IO);
  const toMark = p(t, 2.95, 3.2, IO);
  const E = { x: 610, y: 1100 };
  const efile = {
    x: lerp(860, E.x, eIn),
    y: lerp(1330, E.y, eIn),
    rot: lerp(-1, -4, eIn) * (1 - shrink),
    scale: lerp(0.9, 1.06, eIn) * lerp(1, 1, shrink),
    blur: (1 - eIn) * 10,
  };
  const ew = lerp(CW, 144, shrink);
  const eh = lerp(CH, 144, shrink);

  // ---- roles: one diagonal chain, mark (top-left) -> Junior -> Senior (dominant, lower-right)
  const MARK = { x: 300, y: 690 };
  const JUN = { x: 470, y: 905, r: 44 };
  const SEN = { x: 700, y: 1188, r: 104 };
  const travel = p(t, 3.2, 3.8, IO);
  const mark = { x: lerp(E.x, MARK.x, travel), y: lerp(E.y, MARK.y, travel) };
  const lines = p(t, 3.4, 3.95, IO);
  const jIn = p(t, 3.55, 4.0);
  const sIn = p(t, 3.7, 4.25);
  const gone = p(t, 4.3, 4.75, IO);
  const load = interpolate(t, [4.0, 4.4, 4.6, 5.15], [0, 0.45, 0.45, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: IO });
  const over = p(t, 5.1, 5.4, IO);
  const pulse = over * (0.5 + 0.5 * Math.sin((t - 5.3) * 5.5));
  const ringCol = mix(G, R, over);
  const lineCol = rgb(mix([36, 127, 97], [190, 90, 90], over));

  // chain path: mark -> Junior -> Senior, gently bowed
  const u = { x: SEN.x - MARK.x, y: SEN.y - MARK.y };
  const L = Math.hypot(u.x, u.y);
  const n = { x: u.x / L, y: u.y / L };
  const a = { x: MARK.x + n.x * 78, y: MARK.y + n.y * 78 };
  const b = { x: SEN.x - n.x * (SEN.r + 26), y: SEN.y - n.y * (SEN.r + 26) };

  return (
    <AbsoluteFill style={{ background: "rgb(30,30,30)", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "560px 980px" }}>
        <Img src={staticFile("juno/plate.png")} style={{ position: "absolute", width: 1080, height: 1920 }} />
        {/* texture 1 (large): scuffed mottle, background only, streaked along the diagonal */}
        <Img src={staticFile("juno/tex/mottle.png")} style={{ position: "absolute", width: 1080, height: 1920, mixBlendMode: "overlay", opacity: 0.4 }} />

        {/* background layer: Documents */}
        {docs.opacity > 0.001 ? (
          <Card t={t} title="Documents" inAt={0.3} x={docs.x} y={docs.y} rot={docs.rot} scale={docs.scale} blur={docs.blur} opacity={docs.opacity} content={1}
            items={[{ name: "W-2", s: "ok", at: 0.72 }, { name: "1099", s: "miss", at: 0.88 }, { name: "K-1", s: "miss", at: 1.04 }]} />
        ) : null}

        {/* foreground: E-filing, collapsing into the mark */}
        {eIn > 0.001 && toMark < 1 ? (
          <Card t={t} title="E-filing" inAt={1.5} x={efile.x} y={efile.y} rot={efile.rot} scale={efile.scale} blur={efile.blur}
            opacity={eIn * (1 - toMark)} content={1 - contentOut} w={ew} h={eh} radius={lerp(34, 72, toMark)}
            items={[{ name: "1040", s: "miss", at: 1.9 }, { name: "1120-S", s: "miss", at: 2.05 }, { name: "1065", s: "miss", at: 2.2 }]} />
        ) : null}

        {/* the chain */}
        {lines > 0.002 ? (
          <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
            <path
              d={`M ${a.x} ${a.y} Q ${JUN.x + 40} ${JUN.y - 30} ${b.x} ${b.y}`}
              fill="none" stroke={lineCol} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={`${lines} 1`}
            />
          </svg>
        ) : null}

        {/* midground: the Juno mark */}
        <Img src={staticFile("juno/hub.png")} style={{ position: "absolute", left: mark.x - 140, top: mark.y - 140, width: 280, height: 280, opacity: toMark }} />

        {/* Junior: small, recedes when the role empties */}
        <div style={{ position: "absolute", left: JUN.x - JUN.r, top: JUN.y - JUN.r, width: JUN.r * 2, height: JUN.r * 2, opacity: jIn, transform: `scale(${(0.7 + 0.3 * jIn) * (1 - 0.1 * gone)})`, filter: gone > 0.05 ? `blur(${1.5 * gone}px)` : undefined }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "rgb(30,30,30)", border: `3px dashed rgba(171,174,173,${0.75 * gone})`, boxSizing: "border-box" }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: rgb(G), opacity: 1 - gone, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Person c="rgb(18,58,43)" s={44} />
          </div>
        </div>
        <div style={{ position: "absolute", right: 1080 - (JUN.x - JUN.r - 20), top: JUN.y - 22, fontFamily: SANS, fontWeight: 700, fontSize: 34, color: `rgba(236,238,237,${jIn * (1 - 0.65 * gone)})` }}>Junior</div>

        {/* Senior: the dominant element */}
        <div style={{ position: "absolute", left: SEN.x - SEN.r, top: SEN.y - SEN.r, width: SEN.r * 2, height: SEN.r * 2, opacity: sIn, transform: `scale(${0.75 + 0.25 * sIn})` }}>
          <svg style={{ position: "absolute", left: -30, top: -30, overflow: "visible" }} width={SEN.r * 2 + 60} height={SEN.r * 2 + 60}>
            <circle cx={SEN.r + 30} cy={SEN.r + 30} r={SEN.r + 18} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={14} />
            <circle
              cx={SEN.r + 30} cy={SEN.r + 30} r={SEN.r + 18} fill="none" stroke={rgb(ringCol)} strokeWidth={14} strokeLinecap="round"
              pathLength={1} strokeDasharray={`${load} 1`} transform={`rotate(-90 ${SEN.r + 30} ${SEN.r + 30})`}
              style={{ filter: `drop-shadow(0 0 ${8 + 16 * pulse}px ${rgb(ringCol, 0.75)})` }}
            />
          </svg>
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "rgb(179,246,202)", boxShadow: "0 30px 60px rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Person c="rgb(30,80,60)" s={104} />
          </div>
        </div>
        <div style={{ position: "absolute", right: 1080 - (SEN.x - SEN.r - 44), top: SEN.y - 34, fontFamily: SANS, fontWeight: 700, fontSize: 58, letterSpacing: -0.5, color: `rgba(236,238,237,${sIn})` }}>Senior</div>
      </AbsoluteFill>
      {/* texture 2 (fine): gritty film grain over the frame, quieter in the centre where the focal elements sit */}
      <Img
        src={staticFile(`juno/tex/grain${Math.floor(f / 2) % 8}.png`)}
        style={{
          position: "absolute",
          width: 1080,
          height: 1920,
          mixBlendMode: "overlay",
          opacity: 0.16,
          maskImage: "radial-gradient(ellipse 62% 42% at 52% 50%, rgba(0,0,0,0.35), rgba(0,0,0,1) 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 62% 42% at 52% 50%, rgba(0,0,0,0.35), rgba(0,0,0,1) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
