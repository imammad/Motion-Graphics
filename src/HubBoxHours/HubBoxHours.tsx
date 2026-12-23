/**
 * "Smart filtering", hours version. The HubBox Filters sheet is live vector UI in a 900-unit wide screen.
 *   0.15 title · 0.35 phone · 1.5 subline · 2.5 Staffed · 3.4 Custom on, days + times open in place
 *   4.7 Mo · 5.3 Thu, 12 -> 8 results · 6.3 tap "See 8 results" · hold
 * 1080x1920, 60 fps, 502 frames.
 */
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";

loadFont({ family: "Satoshi", url: staticFile("fonts/Satoshi-Bold.woff2"), weight: "700" });
loadFont({ family: "Satoshi", url: staticFile("fonts/Satoshi-Medium.woff2"), weight: "500" });
loadFont({ family: "InterV", url: staticFile("fonts/Inter.woff2"), weight: "100 900" });

const BLUE = "#24579C";
const SEL = "#E8EDF7";
const W = 900;
const H = 1938;
const K = 0.655; // screen units -> px
const IO = Easing.bezier(0.6, 0, 0.25, 1);
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const p = (t: number, a: number, b: number, e = IO) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

const T = { staffed: 2.5, custom: 3.4, mo: 4.7, thu: 5.3, see: 6.3 };
const OPEN = 235; // extra height of the custom-hours block
const TAPS = [
  { t: T.staffed, x: 723, y: 524 },
  { t: T.custom, x: 815, y: 1208 },
  { t: T.mo, x: 95, y: 1300 },
  { t: T.thu, x: 450, y: 1300 },
  { t: T.see, x: 450, y: 1792 },
];

const Txt: React.FC<{ x: number; y: number; s?: number; w?: number; c?: string; a?: "left" | "center" | "right"; o?: number; children: React.ReactNode }> = ({ x, y, s = 31, w = 500, c = "#14161B", a = "left", o = 1, children }) => (
  <div style={{ position: "absolute", left: x, top: y, fontSize: s, fontWeight: w, color: c, opacity: o, lineHeight: 1, whiteSpace: "nowrap", transform: `translate(${a === "left" ? 0 : a === "center" ? -50 : -100}%, -50%)` }}>{children}</div>
);
const Box: React.FC<{ x: number; y: number; w: number; h: number; r?: number; bg?: string; bd?: string; bw?: number; o?: number; children?: React.ReactNode }> = ({ x, y, w, h, r = 16, bg = "#FAFBFD", bd = "#E7E9EE", bw = 2, o = 1, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: r, background: bg, border: `${bw}px solid ${bd}`, boxSizing: "border-box", opacity: o }}>{children}</div>
);
const Sel: React.FC<{ x: number; y: number; w: number; h: number; r?: number; k: number }> = ({ k, ...b }) => (k > 0.001 ? <Box {...b} bg={SEL} bd={BLUE} bw={4} o={k} /> : null);
const Line: React.FC<{ y: number }> = ({ y }) => <div style={{ position: "absolute", left: 40, top: y, width: 820, height: 2, background: "#E9EAEE" }} />;
const Chev: React.FC<{ y: number }> = ({ y }) => (
  <svg style={{ position: "absolute", left: 802, top: y - 12 }} width="36" height="24" viewBox="0 0 36 24"><path d="M4 19L18 6l14 13" fill="none" stroke="#A3A6AD" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const X: React.FC<{ y: number; c: string }> = ({ y, c }) => (
  <svg style={{ position: "absolute", left: 820, top: y - 20 }} width="40" height="40" viewBox="0 0 40 40"><path d="M5 5l30 30M35 5L5 35" stroke={c} strokeWidth="5" strokeLinecap="round" /></svg>
);
const st = { fill: "none", stroke: BLUE, strokeWidth: 4.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const Clock: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y - s / 2 }} width={s} height={s} viewBox="0 0 52 52"><circle cx="26" cy="26" r="22.5" {...st} /><path d="M26 14v13l8 8" {...st} /></svg>
);
const Moon: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg style={{ position: "absolute", left: x, top: y - 25 }} width="50" height="50" viewBox="0 0 52 52"><path d="M20 5a22 22 0 1 0 28 28A24 24 0 0 1 20 5z" {...st} /></svg>
);
const Cal: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg style={{ position: "absolute", left: x, top: y - 26 }} width="48" height="52" viewBox="0 0 48 52">
    <rect x="3" y="8" width="42" height="40" rx="4" {...st} /><path d="M3 19h42M13 3v8M35 3v8" {...st} />
    {[0, 1, 2].map((i) => [0, 1].map((j) => <circle key={`${i}${j}`} cx={14 + i * 10} cy={29 + j * 10} r="2.6" fill={BLUE} />))}
  </svg>
);
const Pic: React.FC<{ n: string; x: number; y: number; h: number }> = ({ n, x, y, h }) => <Img src={staticFile(`hours/${n}.png`)} style={{ position: "absolute", left: x, top: y - h / 2, height: h }} />;

const Screen: React.FC<{ t: number }> = ({ t }) => {
  const staffed = p(t, T.staffed, T.staffed + 0.28);
  const on = p(t, T.custom, T.custom + 0.3);
  const open = p(t, T.custom + 0.1, T.custom + 0.75);
  const rows = p(t, T.custom + 0.35, T.custom + 0.85);
  const mo = p(t, T.mo, T.mo + 0.25);
  const thu = p(t, T.thu, T.thu + 0.25);
  const eight = p(t, T.thu + 0.15, T.thu + 0.5);
  const press = Math.sin(Math.PI * p(t, T.see - 0.08, T.see + 0.3, Easing.linear));
  const e = open * OPEN;
  const presets = 1 - 0.62 * on;
  return (
    <div style={{ position: "absolute", width: W, height: H, background: "#B2B2B2", fontFamily: "InterV, sans-serif", overflow: "hidden" }}>
      {/* page header, clear of the notch */}
      <Img src={staticFile("hours/head.png")} style={{ position: "absolute", left: 24, top: 108 }} />
      <X y={145} c="#111" />

      <div style={{ position: "absolute", left: 0, top: 210, width: W, height: H, background: "#fff", borderRadius: "42px 42px 0 0" }} />
      <Txt x={32} y={294} s={35} c={BLUE}>Reset</Txt>
      <Txt x={450} y={292} s={40} w={700} a="center" c="#000">Filters</Txt>
      <X y={293} c="#85878C" />
      <div style={{ position: "absolute", left: 0, top: 355, width: W, height: 2, background: "#E9EAEE" }} />

      <Txt x={40} y={430} s={35} w={650}>Service Type</Txt><Chev y={430} />
      <Box x={40} y={472} w={820} h={104} r={20} />
      <div style={{ position: "absolute", left: 313, top: 494, width: 2, height: 60, background: "#DFE2E8", opacity: staffed }} />
      <div style={{ position: "absolute", left: 586, top: 494, width: 2, height: 60, background: "#DFE2E8", opacity: 1 - staffed }} />
      <Sel x={40} y={472} w={273} h={104} r={20} k={1 - staffed} />
      <Sel x={587} y={472} w={273} h={104} r={20} k={staffed} />
      <Txt x={177} y={524} a="center">Any</Txt><Txt x={450} y={524} a="center">Locker</Txt><Txt x={723} y={524} a="center">Staffed</Txt>
      <Line y={615} />

      <Txt x={40} y={670} s={35} w={650}>Maximum Distance</Txt><Chev y={670} />
      <Txt x={196} y={735} s={29} w={650} c={BLUE} a="center">0.8mi</Txt><Txt x={858} y={735} s={29} w={400} c="#85878C" a="right">5 miles</Txt>
      <div style={{ position: "absolute", left: 40, top: 769, width: 820, height: 19, borderRadius: 10, background: "#E0E0E1" }} />
      <div style={{ position: "absolute", left: 40, top: 769, width: 156, height: 19, borderRadius: 10, background: BLUE }} />
      <div style={{ position: "absolute", left: 176, top: 758, width: 40, height: 40, borderRadius: 20, background: BLUE, border: `5px solid ${BLUE}`, boxSizing: "border-box", boxShadow: "inset 0 0 0 5px #fff" }} />
      <Box x={40} y={822} w={820} h={98} r={12} bg="#FAFAFA" bd="#FAFAFA" />
      <Pic n="walk" x={104} y={871} h={44} /><Txt x={148} y={871} s={30} w={400} c="#5D6067">15 min</Txt>
      <Pic n="car" x={388} y={871} h={44} /><Txt x={444} y={871} s={30} w={400} c="#5D6067">3 min</Txt>
      <Pic n="bike" x={672} y={871} h={44} /><Txt x={724} y={871} s={30} w={400} c="#5D6067">5 min</Txt>
      {[315, 590].map((x) => <div key={x} style={{ position: "absolute", left: x, top: 852, width: 2, height: 38, background: "#E3E4E8" }} />)}
      <Line y={958} />

      <Txt x={40} y={1014} s={35} w={650}>Opening Hours</Txt><Chev y={1014} />
      <div style={{ opacity: presets }}>
        <Box x={40} y={1058} w={200} h={98} r={49} /><Clock x={72} y={1107} s={48} /><Txt x={140} y={1107} s={30}>24/7</Txt>
        <Box x={258} y={1058} w={298} h={98} r={49} /><Moon x={286} y={1107} /><Txt x={352} y={1107} s={30}>Late <span style={{ fontSize: 24, fontWeight: 400, color: "#6B6E75" }}>(20:00+)</span></Txt>
        <Box x={574} y={1058} w={286} h={98} r={49} /><Cal x={606} y={1107} /><Txt x={674} y={1107} s={30}>Weekends</Txt>
      </div>
      <Txt x={40} y={1208} s={30} w={400} c="#5D6067">Custom</Txt>
      <div style={{ position: "absolute", left: 770, top: 1183, width: 90, height: 50, borderRadius: 25, background: "#D0D3D9" }} />
      <div style={{ position: "absolute", left: 770, top: 1183, width: 90, height: 50, borderRadius: 25, background: BLUE, opacity: on }} />
      <div style={{ position: "absolute", left: 775 + 40 * on, top: 1188, width: 40, height: 40, borderRadius: 20, background: "#fff", boxShadow: "0 2px 5px rgba(0,0,0,.18)" }} />

      {/* custom hours open in place */}
      <div style={{ position: "absolute", left: 0, top: 1250, width: W, height: e, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: -1250 - (1 - rows) * 26, width: W, height: H, opacity: rows }}>
          {["Mo", "Tu", "We", "Thu", "Fr", "Sa", "Su"].map((d, i) => {
            const x = 40 + i * 118.3;
            return (
              <React.Fragment key={d}>
                <Box x={x} y={1258} w={110} h={84} />
                <Sel x={x} y={1258} w={110} h={84} r={16} k={d === "Mo" ? mo : d === "Thu" ? thu : 0} />
                <Txt x={x + 55} y={1300} s={29} a="center">{d}</Txt>
              </React.Fragment>
            );
          })}
          <Box x={40} y={1364} w={374} h={98} bg="#fff" /><Clock x={72} y={1413} s={42} /><Txt x={134} y={1413} s={30} w={450}>12:00</Txt>
          <Txt x={450} y={1413} a="center" c="#5D6067">–</Txt>
          <Box x={486} y={1364} w={374} h={98} bg="#fff" /><Clock x={518} y={1413} s={42} /><Txt x={580} y={1413} s={30} w={450}>20:00</Txt>
        </div>
      </div>

      <div style={{ position: "absolute", left: 0, top: e, width: W, height: H }}>
        <Line y={1262} />
        <Txt x={40} y={1318} s={35} w={650}>Courier</Txt><Chev y={1318} />
        <Box x={40} y={1358} w={190} h={98} r={49} bg="#F9FBFD" /><Pic n="dpd" x={68} y={1407} h={66} /><Txt x={136} y={1407} s={30}>DPD</Txt>
        <Box x={248} y={1358} w={186} h={98} r={49} bg="#F9FBFD" /><Pic n="ups" x={276} y={1407} h={66} /><Txt x={342} y={1407} s={30}>UPS</Txt>
        <Box x={452} y={1358} w={312} h={98} r={49} bg="#F9FBFD" /><Pic n="rm" x={480} y={1407} h={66} /><Txt x={590} y={1407} s={30}>Royal Mail</Txt>
        <Line y={1496} />
        <Txt x={40} y={1556} s={35} w={650} c="#63666C">Location Type</Txt>
      </div>

      {/* sticky footer */}
      <div style={{ position: "absolute", left: 0, top: 1704, width: W, height: 240, background: "linear-gradient(180deg, rgba(255,255,255,0), #fff 34px)" }} />
      <div style={{ position: "absolute", left: 40, top: 1744, width: 820, height: 96, borderRadius: 12, background: BLUE, transform: `scale(${1 - 0.025 * press})`, filter: `brightness(${1 - 0.14 * press})` }}>
        <Txt x={410} y={48} s={35} a="center" c="#fff" o={1 - p(eight, 0, 0.5, Easing.linear)}>See 12 results</Txt>
        <Txt x={410} y={48} s={35} a="center" c="#fff" o={p(eight, 0.5, 1, Easing.linear)}>See 8 results</Txt>
      </div>

      <Touch t={t} />
    </div>
  );
};

const Touch: React.FC<{ t: number }> = ({ t }) => {
  let x = TAPS[0].x, y = TAPS[0].y + 160 * (1 - p(t, T.staffed - 0.6, T.staffed - 0.1));
  for (let i = 1; i < TAPS.length; i++) {
    const gap = TAPS[i].t - TAPS[i - 1].t;
    const k = p(t, TAPS[i].t - Math.min(0.62, gap - 0.12), TAPS[i].t - 0.06);
    x = mix(x, TAPS[i].x, k); y = mix(y, TAPS[i].y, k);
  }
  const o = p(t, T.staffed - 0.6, T.staffed - 0.3) * (1 - p(t, T.see + 0.3, T.see + 0.65));
  const down = Math.max(...TAPS.map((a) => p(t, a.t - 0.12, a.t, OUT) * (1 - p(t, a.t + 0.03, a.t + 0.22))));
  return (
    <>
      {TAPS.map((a) => {
        const k = p(t, a.t, a.t + 0.55, OUT);
        return k > 0 && k < 1 ? <div key={a.t} style={{ position: "absolute", left: a.x - 75, top: a.y - 75, width: 150, height: 150, borderRadius: 75, border: "5px solid #EF296A", boxSizing: "border-box", opacity: 0.8 * (1 - k), transform: `scale(${0.45 + 0.75 * k})` }} /> : null;
      })}
      <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(239,41,106,0.30)", border: "4px solid rgba(239,41,106,0.75)", boxSizing: "border-box", opacity: o, transform: `scale(${1 - 0.2 * down})` }} />
    </>
  );
};

export const HubBoxHours: React.FC = () => {
  const t = useCurrentFrame() / 60;
  const title = p(t, 0.15, 0.75, OUT);
  const sub = p(t, 1.5, 2.1, OUT);
  const inn = p(t, 0.35, 1.5, OUT);
  const op = p(t, 0.35, 0.7, Easing.linear);
  const sw = W * K, sh = H * K, B = 19, R = 78;
  const ry = mix(-24, -15, inn) + 10 * p(t, 0.9, 8.4, Easing.bezier(0.35, 0, 0.5, 1));
  return (
    <AbsoluteFill style={{ background: "#14122f", overflow: "hidden" }}>
      <Img src={staticFile("hours/bg.png")} style={{ position: "absolute", width: 1080, height: 1920 }} />
      <div style={{ position: "absolute", top: 240, width: 1080, textAlign: "center", fontFamily: "Satoshi", fontWeight: 700, fontSize: 88, letterSpacing: -2, lineHeight: 1.2, color: "#fff", opacity: title, transform: `translateY(${(1 - title) * 24}px)`, filter: title < 0.995 ? `blur(${(1 - title) * 12}px)` : undefined }}>Smart filtering</div>
      <div style={{ position: "absolute", top: 352, width: 1080, textAlign: "center", fontFamily: "Satoshi", fontWeight: 500, fontSize: 36, lineHeight: 1.3, color: "rgba(255,255,255,0.75)", opacity: sub, transform: `translateY(${(1 - sub) * 14}px)` }}>the right pickup point, first</div>
      <div style={{ position: "absolute", left: 250, top: 1815, width: 580, height: 70, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,.6), rgba(0,0,0,0) 70%)", filter: "blur(10px)", opacity: inn }} />
      <AbsoluteFill style={{ perspective: 2400, perspectiveOrigin: "50% 58%" }}>
        <div style={{ position: "absolute", left: 540 - sw / 2 - B, top: 462, width: sw + 2 * B, height: sh + 2 * B, opacity: op, transform: `translateY(${(1 - inn) * 460}px) rotateX(${mix(8, 2, inn)}deg) rotateY(${ry}deg)` }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: R + B, background: "linear-gradient(145deg, #2b1a2c, #120d18 40%, #0c0910)", boxShadow: "0 0 0 3px #EF3A6C, 0 0 34px rgba(239,41,106,.55), 0 50px 90px rgba(5,3,15,.5)" }} />
          <div style={{ position: "absolute", left: B, top: B, width: sw, height: sh, borderRadius: R, overflow: "hidden", background: "#fff" }}>
            <div style={{ width: W, height: H, transform: `scale(${K})`, transformOrigin: "0 0" }}><Screen t={t} /></div>
            {/* notch */}
            <svg style={{ position: "absolute", left: sw / 2 - 135, top: -3 }} width="270" height="56" viewBox="0 0 270 54">
              <path d="M0 0H270C258 0 254 5 254 14V20C254 40 240 52 220 52H50C30 52 16 40 16 20V14C16 5 12 0 0 0Z" fill="#0c0910" />
              <circle cx="72" cy="22" r="6" fill="#1b2140" /><circle cx="72" cy="22" r="2.6" fill="#3d4f8f" />
            </svg>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
