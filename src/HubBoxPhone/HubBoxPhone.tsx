/**
 * HubBox Video 04, comp 18: clean iPhone mockup with the real HubBox screens.
 * VO: "A locker (0.0), pick-up points (0.76), supermarket (1.46) or other collection location (1.96-3.42)".
 *   0.00  phone rises in from soft focus, Map view
 *   0.62  page slides to List view            ("pick-up points")
 *   1.36  Filters sheet springs up            ("supermarket")
 *   1.98  button lights: "See 12 results"     ("or other")
 *   2.55  sheet eases away onto the results   ("collection location"), hold
 * A slow 3D drift keeps the phone alive throughout. 1080x1920, 60 fps, 235 frames.
 */
import { loadFont } from "@remotion/fonts";
import { CameraMotionBlur } from "@remotion/motion-blur";
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

loadFont({ family: "Satoshi", url: staticFile("fonts/Satoshi-Bold.woff2"), weight: "700" });

const FPS = 60;
const SW = 600; // screen width
const BAR = 52; // status bar height
const SH = 1300; // screen height
const IMG_H = (h: number) => (h * SW) / 900;
const SHEET_Y = (177 / 900) * SW; // top of the white filter sheet in the filters screenshots
const IO = Easing.bezier(0.65, 0, 0.35, 1);
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const IN = Easing.bezier(0.55, 0, 0.75, 0.2);
const p = (t: number, a: number, b: number, e = IO) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

const Shot: React.FC<{ name: string; h: number; style?: React.CSSProperties }> = ({ name, h, style }) => (
  <Img src={staticFile(`hbux/${name}.png`)} style={{ position: "absolute", left: 0, top: 0, width: SW, height: IMG_H(h), ...style }} />
);

const StatusBar: React.FC = () => (
  <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: BAR, background: "#fff", zIndex: 5 }}>
    <div style={{ position: "absolute", left: 46, top: 15, fontFamily: "Satoshi, sans-serif", fontWeight: 700, fontSize: 21, color: "#111" }}>9:41</div>
    <svg style={{ position: "absolute", right: 36, top: 19 }} width="74" height="16" viewBox="0 0 74 16">
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 6} y={11 - i * 3} width="4" height={4 + i * 3} rx="1" fill="#111" />
      ))}
      <path d="M33 6.5a9 9 0 0 1 12 0M35.5 9.3a5.2 5.2 0 0 1 7 0" fill="none" stroke="#111" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="39" cy="12.3" r="1.6" fill="#111" />
      <rect x="51" y="2" width="20" height="11" rx="3" fill="none" stroke="#111" strokeWidth="1.3" opacity="0.5" />
      <rect x="53" y="4" width="14" height="7" rx="1.6" fill="#111" />
      <rect x="72" y="5.5" width="1.6" height="4" rx="0.8" fill="#111" opacity="0.5" />
    </svg>
  </div>
);

const Screen: React.FC<{ t: number; fps: number; f: number }> = ({ t, fps, f }) => {
  // page slide map -> list
  const slide = p(t, 0.62, 1.14);
  // filter sheet: springs up, then eases away
  const upS = spring({ frame: f - 1.36 * fps, fps, config: { damping: 22, stiffness: 120, mass: 1 } });
  const down = p(t, 2.55, 3.0, IN);
  const up = Math.max(0, Math.min(1.02, upS)) * (1 - down);
  const btn = p(t, 2.0, 2.12);
  const base = t < 2.55 ? "list" : "results";
  const sheetTop = SHEET_Y + (SH - BAR - SHEET_Y) * (1 - up);
  return (
    <div style={{ position: "absolute", inset: 0, background: "#fff", overflow: "hidden" }}>
      <StatusBar />
      {up > 0.001 ? (
        <div style={{ position: "absolute", inset: 0, zIndex: 6, pointerEvents: "none", background: `rgba(0,0,0,${0.32 * Math.min(1, up)})`, clipPath: `inset(0 0 ${SH - BAR - sheetTop}px 0)` }} />
      ) : null}
      <div style={{ position: "absolute", left: 0, top: BAR, width: SW, height: SH - BAR, overflow: "hidden" }}>
        {/* map and list slide together like a native push */}
        {slide < 1 ? <Shot name="map" h={2000} style={{ transform: `translateX(${-slide * SW * 0.3}px)`, filter: `brightness(${1 - 0.08 * slide})` }} /> : null}
        {slide > 0 && t < 2.55 ? (
          <Shot name="list" h={2000} style={{ transform: `translateX(${(1 - slide) * SW}px)`, boxShadow: "-20px 0 40px rgba(0,0,0,0.12)" }} />
        ) : null}
        {t >= 2.55 ? <Shot name="results" h={2000} /> : null}
        {/* dim under the sheet */}
        {up > 0.001 ? (
          <div style={{ position: "absolute", left: 0, top: sheetTop, width: SW, height: SH, overflow: "hidden", borderRadius: "18px 18px 0 0", boxShadow: "0 -10px 40px rgba(0,0,0,0.18)" }}>
            <Shot name="filters0" h={2088} style={{ top: -SHEET_Y }} />
            {/* sticky footer: the results button pinned to the bottom of the sheet */}
            <div style={{ position: "absolute", left: 0, width: SW, top: SH - BAR - SHEET_Y - 190, height: 190, background: "linear-gradient(180deg, rgba(255,255,255,0), #fff 22%)" }}>
              {(["filters0", "filters1"] as const).map((n, i) => (
                <div key={n} style={{ position: "absolute", left: 0, top: 40, width: SW, height: IMG_H(1966 - 1860), overflow: "hidden", opacity: i === 0 ? 1 : btn }}>
                  <Img src={staticFile(`hbux/${n}.png`)} style={{ position: "absolute", left: 0, top: -IMG_H(1860), width: SW, height: IMG_H(2088) }} />
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
      {base === "results" ? null : null}
    </div>
  );
};

const Phone: React.FC<{ t: number; f: number; fps: number }> = ({ t, f, fps }) => {
  const R = 86;
  const B = 18; // bezel
  return (
    <div style={{ position: "relative", width: SW + 2 * B, height: SH + 2 * B }}>
      {/* side buttons */}
      {[
        { side: "l", y: 250, h: 46 },
        { side: "l", y: 330, h: 90 },
        { side: "l", y: 440, h: 90 },
        { side: "r", y: 370, h: 140 },
      ].map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            [b.side === "l" ? "left" : "right"]: -5,
            top: b.y,
            width: 7,
            height: b.h,
            borderRadius: 4,
            background: "linear-gradient(90deg, #9e1546, #ff7aa3 50%, #8a1240)",
          }}
        />
      ))}
      {/* titanium frame */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: R + B,
          background: "linear-gradient(145deg, #ff8fb2 0%, #ef296a 20%, #b8174f 50%, #ef296a 80%, #ffa0be 100%)",
          boxShadow: "0 60px 120px rgba(5,3,15,0.65), 0 18px 40px rgba(5,3,15,0.45), 0 0 60px rgba(239,41,106,0.25)",
        }}
      />
      <div style={{ position: "absolute", inset: 4, borderRadius: R + B - 4, background: "#050507" }} />
      {/* screen */}
      <div style={{ position: "absolute", left: B, top: B, width: SW, height: SH, borderRadius: R, overflow: "hidden" }}>
        <Screen t={t} f={f} fps={fps} />
        {/* glass reflection */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(${115 + t * 4}deg, rgba(255,255,255,0) 35%, rgba(255,255,255,0.07) 45%, rgba(255,255,255,0) 58%)`,
          }}
        />
      </div>
      {/* Dynamic Island */}
      <div style={{ position: "absolute", left: B + SW / 2 - 64, top: B + 12, width: 128, height: 36, borderRadius: 18, background: "#000" }} />
    </div>
  );
};

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;

  const enter = spring({ frame: f, fps, config: { damping: 26, stiffness: 90, mass: 1.1 } });
  const blur = interpolate(t, [0, 0.45], [14, 0], { extrapolateRight: "clamp", easing: OUT });
  const op = interpolate(t, [0, 0.25], [0, 1], { extrapolateRight: "clamp" });
  // slow 3D drift
  const ry = interpolate(t, [0, 3.92], [-14, 6], { easing: Easing.bezier(0.3, 0, 0.4, 1) }) * 1;
  const rx = 6 - 4 * p(t, 0, 3.92, Easing.bezier(0.3, 0, 0.4, 1));
  const float = Math.sin(t * 1.6) * 6;
  const scale = interpolate(enter, [0, 1], [0.8, 0.98]);
  const y = interpolate(enter, [0, 1], [520, 0]) + float;

  return (
    <AbsoluteFill style={{ background: "#120f24", overflow: "hidden" }}>
      {/* brand ground: navy with a soft pink glow behind the phone */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 45% at 50% 52%, rgba(239,41,106,0.28), rgba(239,41,106,0) 70%), linear-gradient(180deg, #0f0b19 0%, #15122a 55%, #1a1636 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 45% 25% at 30% 30%, rgba(98,62,214,0.25), rgba(0,0,0,0) 70%)" }} />
      {/* floor shadow */}
      <div
        style={{
          position: "absolute",
          left: 540 - 300,
          top: 1700 + y * 0.2,
          width: 600,
          height: 80,
          borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(0,0,0,0.55), rgba(0,0,0,0) 70%)",
          opacity: op * 0.9,
          filter: "blur(12px)",
        }}
      />
      <AbsoluteFill style={{ perspective: 2600, alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            transform: `translateY(${y}px) scale(${scale}) rotateX(${rx}deg) rotateY(${ry}deg)`,
            transformStyle: "preserve-3d",
            opacity: op,
            filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
          }}
        >
          <Phone t={t} f={f} fps={fps} />
        </div>
      </AbsoluteFill>
      <Audio src={staticFile("hbux/vo.m4a")} />
    </AbsoluteFill>
  );
};

export const HubBoxPhone: React.FC = () => (
  <CameraMotionBlur shutterAngle={180} samples={8}>
    <Scene />
  </CameraMotionBlur>
);

export const HUBBOX_PHONE = { fps: FPS, frames: 235 };
