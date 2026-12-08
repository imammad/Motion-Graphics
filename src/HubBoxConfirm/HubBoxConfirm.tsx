/**
 * HubBox Video 11 (Smart filtering) rebuilt with the real HubBox screens and a clear Confirm tap.
 * VO: "Smart filtering by distance (0.94), hours (1.76), carrier (2.42) and collection type (3.10).
 *      The right pick-up point (4.1) surfaced first (5.4), meaning less drop-off (6.2) and more completed orders (7.4)."
 *   0.45  Filters sheet springs up over the map; a pink focus box walks Distance > Hours > Courier > Type
 *   3.30  button lights "See 12 results", finger taps it (3.62), sheet drops onto the filtered list
 *   4.10  the top match (Martin's) gets a pink ring + "Best match" tag
 *   4.95  finger travels to Confirm, presses at 5.45: press, ripple, button turns pink "Confirmed"
 *   6.00  page pushes to checkout: "Your Pickup Point" card rings pink with a check
 *   6.22 / 7.36  "Less drop-off" / "More completed orders" chips float over the phone edges
 * 1080x1920, 60 fps, 528 frames.
 */
import { loadFont } from "@remotion/fonts";
import { CameraMotionBlur } from "@remotion/motion-blur";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

loadFont({ family: "Satoshi", url: staticFile("fonts/Satoshi-Bold.woff2"), weight: "700" });

export const PINK = "#EF296A";
export const SW = 600;
export const BAR = 52;
export const SH = 1300;
const K = SW / 900; // hbux image scale
const SHEET_Y = 177 * K;
export const IO = Easing.bezier(0.65, 0, 0.35, 1);
export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const IN = Easing.bezier(0.55, 0, 0.75, 0.2);
export const p = (t: number, a: number, b: number, e = IO) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const Shot: React.FC<{ name: string; h: number; style?: React.CSSProperties }> = ({ name, h, style }) => (
  <Img src={staticFile(`hbux/${name}.png`)} style={{ position: "absolute", left: 0, top: 0, width: SW, height: h * K, ...style }} />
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
    </svg>
  </div>
);

// filter sections in filters-image coords [top, bottom], focused on the VO words
const SECTIONS: [number, number, number][] = [
  [0.94, 640, 880], // distance
  [1.76, 1000, 1290], // hours
  [2.42, 1450, 1610], // courier
  [3.1, 1712, 1850], // type
];

export const Check: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// touch point: soft white disc that presses down
export const Finger: React.FC<{ x: number; y: number; press: number; op: number }> = ({ x, y, press, op }) => (
  <div
    style={{
      position: "absolute",
      left: x - 34,
      top: y - 34,
      width: 68,
      height: 68,
      borderRadius: 34,
      background: "rgba(255,255,255,0.55)",
      border: "3px solid rgba(255,255,255,0.95)",
      boxShadow: `0 ${10 - 7 * press}px ${26 - 14 * press}px rgba(10,6,30,0.45)`,
      transform: `scale(${1 - 0.18 * press})`,
      opacity: op,
      zIndex: 20,
    }}
  />
);

export const Ripple: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) =>
  k > 0 && k < 1 ? (
    <div
      style={{
        position: "absolute",
        left: x - 120,
        top: y - 120,
        width: 240,
        height: 240,
        borderRadius: 120,
        border: `${6 * (1 - k)}px solid ${PINK}`,
        transform: `scale(${0.25 + 0.9 * k})`,
        opacity: 1 - k,
        zIndex: 19,
      }}
    />
  ) : null;

const Screen: React.FC<{ t: number; f: number; fps: number }> = ({ t, f, fps }) => {
  // ---- filters sheet over the map
  const upS = spring({ frame: f - 0.45 * fps, fps, config: { damping: 22, stiffness: 120, mass: 1 } });
  const down = p(t, 3.78, 4.18, IN);
  const up = Math.max(0, Math.min(1.02, upS)) * (1 - down);
  const sheetTop = SHEET_Y + (SH - BAR - SHEET_Y) * (1 - up);
  const scroll = 260 * p(t, 2.6, 3.05);
  const btn = p(t, 3.28, 3.42);
  const sheetH = SH - BAR - SHEET_Y;
  // focus box walking through the sections
  let fy0 = SECTIONS[0][1];
  let fy1 = SECTIONS[0][2];
  for (let i = 1; i < SECTIONS.length; i++) {
    const k = p(t, SECTIONS[i][0] - 0.3, SECTIONS[i][0] + 0.12);
    fy0 = lerp(fy0, SECTIONS[i][1], k);
    fy1 = lerp(fy1, SECTIONS[i][2], k);
  }
  const focusOp = p(t, 0.78, 1.0) * (1 - p(t, 3.2, 3.4));
  const toSheet = (y: number) => (y - 177) * K - scroll;
  // tap on "See 12 results"
  const resBtnY = BAR + sheetTop + sheetH - 190 + 40 + (1913 - 1860) * K;
  // ---- results + confirm
  const resultsOn = t >= 3.78;
  const ring = p(t, 4.1, 4.45, OUT);
  const tag = spring({ frame: f - 4.45 * fps, fps, config: { damping: 14, stiffness: 160 } });
  const cardTop = BAR + 608 * K;
  const cardH = 340 * K;
  const cx = BAR; // unused offset guard
  void cx;
  const confX = ((638 + 860) / 2) * K;
  const confY = BAR + ((711 + 775) / 2) * K;
  const press = p(t, 5.42, 5.52) * (1 - p(t, 5.6, 5.75));
  const confirmed = p(t, 5.55, 5.7);
  const ripple = interpolate(t, [5.5, 6.05], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: OUT });
  // ---- push to checkout
  const push = p(t, 5.98, 6.5, Easing.bezier(0.3, 0, 0, 1));
  const ring2 = p(t, 6.45, 6.8, OUT);
  const badge = spring({ frame: f - 6.6 * fps, fps, config: { damping: 12, stiffness: 170 } });
  const C = SW / 1170;
  const c2 = { x: 40 * C, y: 1890 * C, w: 1090 * C, h: 340 * C };

  // finger path: tap results button, then Confirm
  let fx = SW * 0.8;
  let fy = SH + 120;
  let fop = 0;
  let fpress = 0;
  if (t < 4.2) {
    const a = p(t, 3.0, 3.55, Easing.bezier(0.25, 0.1, 0.25, 1));
    fx = lerp(SW * 0.85, SW * 0.5, a);
    fy = lerp(SH + 80, resBtnY, a);
    fop = p(t, 3.0, 3.2) * (1 - p(t, 3.8, 4.0));
    fpress = p(t, 3.56, 3.64) * (1 - p(t, 3.7, 3.82));
  } else {
    const a = p(t, 4.85, 5.42, Easing.bezier(0.25, 0.1, 0.25, 1));
    fx = lerp(SW * 0.55, confX, a);
    fy = lerp(SH + 80, confY + 4, a);
    fop = p(t, 4.85, 5.05) * (1 - p(t, 5.85, 6.05));
    fpress = press;
  }
  const ripple1 = interpolate(t, [3.6, 4.05], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: OUT });

  return (
    <div style={{ position: "absolute", inset: 0, background: "#fff", overflow: "hidden" }}>
      {/* list page (slides left under the checkout push) */}
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${-push * SW * 0.3}px)`, filter: `brightness(${1 - 0.1 * push})` }}>
        <StatusBar />
        {up > 0.001 ? (
          <div style={{ position: "absolute", inset: 0, zIndex: 6, background: `rgba(0,0,0,${0.32 * Math.min(1, up)})`, clipPath: `inset(0 0 ${SH - BAR - sheetTop}px 0)` }} />
        ) : null}
        <div style={{ position: "absolute", left: 0, top: BAR, width: SW, height: SH - BAR, overflow: "hidden" }}>
          {resultsOn ? <Shot name="results_m" h={2000} /> : <Shot name="map" h={2000} />}
          {/* best match ring */}
          {resultsOn && ring > 0 ? (
            <>
              <div
                style={{
                  position: "absolute",
                  left: 8,
                  top: cardTop - BAR + 4,
                  width: SW - 16,
                  height: cardH - 8,
                  borderRadius: 18,
                  border: `3px solid ${PINK}`,
                  boxShadow: `0 0 0 ${8 * ring}px rgba(239,41,106,0.14)`,
                  opacity: ring,
                  transform: `scale(${0.97 + 0.03 * ring})`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  right: 22,
                  top: cardTop - BAR - 16,
                  padding: "6px 14px",
                  borderRadius: 20,
                  background: PINK,
                  color: "#fff",
                  fontFamily: "Satoshi, sans-serif",
                  fontWeight: 700,
                  fontSize: 17,
                  letterSpacing: 0.5,
                  transform: `scale(${Math.max(0, tag)})`,
                  transformOrigin: "right center",
                }}
              >
                BEST MATCH
              </div>
            </>
          ) : null}
          {/* Confirm button press -> pink Confirmed */}
          {resultsOn ? (
            <div
              style={{
                position: "absolute",
                left: 638 * K,
                top: 711 * K,
                width: 222 * K,
                height: 64 * K,
                borderRadius: 7,
                overflow: "hidden",
                transform: `scale(${1 - 0.07 * press + 0.04 * Math.sin(Math.PI * confirmed)})`,
                boxShadow: confirmed > 0 ? `0 8px 22px rgba(239,41,106,${0.45 * confirmed})` : undefined,
              }}
            >
              <Img src={staticFile("hbux/results_m.png")} style={{ position: "absolute", left: -638 * K, top: -711 * K, width: SW, height: 2000 * K, filter: `brightness(${1 - 0.25 * press})` }} />
              <div style={{ position: "absolute", inset: 0, background: PINK, opacity: confirmed, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, color: "#fff", fontFamily: "Satoshi, sans-serif", fontWeight: 700, fontSize: 20 }}>
                <Check size={22} />
                Confirmed
              </div>
            </div>
          ) : null}
          {up > 0.001 ? (
            <div style={{ position: "absolute", left: 0, top: sheetTop, width: SW, height: SH, overflow: "hidden", borderRadius: "18px 18px 0 0", boxShadow: "0 -10px 40px rgba(0,0,0,0.18)", background: "#fff" }}>
              <Shot name="filters1" h={2088} style={{ top: -SHEET_Y - scroll }} />
              <div style={{ position: "absolute", left: 0, width: SW, top: toSheet(1850), height: SH, background: "#fff" }} />
              {/* pink focus box */}
              <div
                style={{
                  position: "absolute",
                  left: 6,
                  width: SW - 12,
                  top: toSheet(fy0) - 8,
                  height: (fy1 - fy0) * K + 16,
                  borderRadius: 16,
                  border: `3px solid ${PINK}`,
                  background: "rgba(239,41,106,0.06)",
                  boxShadow: "0 0 0 6px rgba(239,41,106,0.12)",
                  opacity: focusOp,
                }}
              />
              {/* sticky footer with the results button */}
              <div style={{ position: "absolute", left: 0, width: SW, top: sheetH - 190, height: 190, background: "linear-gradient(180deg, rgba(255,255,255,0), #fff 22%)" }}>
                {(["filters0", "filters1"] as const).map((n, i) => (
                  <div key={n} style={{ position: "absolute", left: 0, top: 40, width: SW, height: (1966 - 1860) * K, overflow: "hidden", opacity: i === 0 ? 1 : btn, transform: `scale(${1 - 0.03 * fpress * (t < 4.2 ? 1 : 0)})` }}>
                    <Img src={staticFile(`hbux/${n}.png`)} style={{ position: "absolute", left: 0, top: -1860 * K, width: SW, height: 2088 * K }} />
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
        <Ripple x={SW / 2} y={resBtnY} k={ripple1} />
        <Ripple x={confX} y={confY} k={ripple} />
        <Finger x={fx} y={fy} press={fpress} op={fop} />
      </div>
      {/* checkout: pickup point confirmed */}
      {push > 0 ? (
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - push) * SW}px)`, boxShadow: "-20px 0 40px rgba(0,0,0,0.15)" }}>
          <Img src={staticFile("hbux/confirmed.png")} style={{ position: "absolute", left: 0, top: 0, width: SW, height: 2532 * C }} />
          {ring2 > 0 ? (
            <div
              style={{
                position: "absolute",
                left: c2.x - 6,
                top: c2.y - 6,
                width: c2.w + 12,
                height: c2.h + 12,
                borderRadius: 16,
                border: `3px solid ${PINK}`,
                boxShadow: `0 0 0 ${8 * ring2}px rgba(239,41,106,0.14)`,
                opacity: ring2,
              }}
            />
          ) : null}
          <div
            style={{
              position: "absolute",
              left: c2.x + c2.w - 26,
              top: c2.y - 26,
              width: 48,
              height: 48,
              borderRadius: 24,
              background: PINK,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${Math.max(0, badge)})`,
              boxShadow: "0 6px 16px rgba(239,41,106,0.45)",
            }}
          >
            <Check size={30} />
          </div>
        </div>
      ) : null}
    </div>
  );
};

export const Bg: React.FC = () => (
  <>
      <AbsoluteFill style={{ background: "#0a0916" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 38% at 8% 38%, rgba(30,26,110,0.85), rgba(20,18,70,0.35) 50%, rgba(10,9,22,0) 80%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 55% 30% at 95% 68%, rgba(95,16,45,0.75), rgba(60,10,35,0.3) 50%, rgba(10,9,22,0) 80%)" }} />
  </>
);

export const Phone: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const R = 86;
  const B = 18;
  return (
    <div style={{ position: "relative", width: SW + 2 * B, height: SH + 2 * B }}>
      {[
        { side: "l", y: 250, h: 46 },
        { side: "l", y: 330, h: 90 },
        { side: "l", y: 440, h: 90 },
        { side: "r", y: 370, h: 140 },
      ].map((b, i) => (
        <div key={i} style={{ position: "absolute", [b.side === "l" ? "left" : "right"]: -5, top: b.y, width: 7, height: b.h, borderRadius: 4, background: "linear-gradient(90deg, #9e1546, #ff7aa3 50%, #8a1240)" }} />
      ))}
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
      <div style={{ position: "absolute", left: B, top: B, width: SW, height: SH, borderRadius: R, overflow: "hidden" }}>
        {children}
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(${115 + t * 4}deg, rgba(255,255,255,0) 35%, rgba(255,255,255,0.06) 45%, rgba(255,255,255,0) 58%)` }} />
      </div>
      <div style={{ position: "absolute", left: B + SW / 2 - 64, top: B + 12, width: 128, height: 36, borderRadius: 18, background: "#000" }} />
    </div>
  );
};

// floating callout chip that overlaps the phone edge
export const Chip: React.FC<{ t: number; f: number; fps: number; at: number; label: string; icon: "down" | "up"; x: number; y: number; from: 1 | -1 }> = ({ t, f, fps, at, label, icon, x, y, from }) => {
  const k = spring({ frame: f - at * fps, fps, config: { damping: 20, stiffness: 110, mass: 0.9 } });
  const fade = p(t, at, at + 0.35, OUT);
  const float = Math.sin((t - at) * 1.7 + (from > 0 ? 1 : 0)) * 6 * fade;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "14px 28px 14px 14px",
        borderRadius: 40,
        background: "rgba(26,22,54,0.92)",
        border: "1.5px solid rgba(239,41,106,0.55)",
        boxShadow: "0 18px 40px rgba(5,3,15,0.55), 0 0 30px rgba(239,41,106,0.25)",
        opacity: fade,
        transform: `translate(${(1 - k) * 70 * from}px, ${float}px) scale(${0.85 + 0.15 * k})`,
        transformOrigin: from > 0 ? "right center" : "left center",
        filter: fade < 1 ? `blur(${(1 - fade) * 8}px)` : undefined,
        fontFamily: "Satoshi, sans-serif",
        fontWeight: 700,
        fontSize: 36,
        color: "#fff",
        whiteSpace: "nowrap",
      }}
    >
      <div style={{ width: 48, height: 48, borderRadius: 24, background: PINK, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="26" height="26" viewBox="0 0 24 24">
          <path d={icon === "down" ? "M12 5v14M6 13l6 6 6-6" : "M12 19V5M6 11l6-6 6 6"} fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      {label}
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
  const ry = interpolate(t, [0, 8.8], [-10, 8], { easing: Easing.bezier(0.3, 0, 0.4, 1) });
  const rx = 5 - 3 * p(t, 0, 8.8, Easing.bezier(0.3, 0, 0.4, 1));
  const float = Math.sin(t * 1.4) * 5;
  // push in a touch on the Confirm moment
  const zk = p(t, 4.7, 5.4) * (1 - p(t, 5.98, 6.5));
  const zoom = 0.24 * zk;
  const scale = interpolate(enter, [0, 1], [0.66, 0.79]) + zoom;
  const y = interpolate(enter, [0, 1], [520, 0]) + float + 70 * zk;

  const title = p(t, 0.05, 0.6, OUT);
  const sub = p(t, 4.05, 4.6, OUT);

  return (
    <AbsoluteFill style={{ background: "#0a0916", overflow: "hidden" }}>
      <Bg />
      {/* titles */}
      <div style={{ position: "absolute", top: 105, width: "100%", textAlign: "center", lineHeight: 1.1, fontFamily: "Satoshi, sans-serif", fontWeight: 700, color: "#fff" }}>
        <div style={{ fontSize: 76, letterSpacing: -1, opacity: title, transform: `translateY(${(1 - title) * 24}px)`, filter: title < 1 ? `blur(${(1 - title) * 10}px)` : undefined }}>Smart filtering</div>
        <div style={{ fontSize: 36, marginTop: 2, color: "rgba(255,255,255,0.72)", opacity: sub, transform: `translateY(${(1 - sub) * 16}px)` }}>
          The right pickup point, <span style={{ color: PINK }}>first</span>
        </div>
      </div>
      <AbsoluteFill style={{ perspective: 2600, alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            transform: `translateX(${-115 * zk}px) translateY(${y + 40}px) scale(${scale}) rotateX(${rx}deg) rotateY(${ry}deg)`,
            transformStyle: "preserve-3d",
            opacity: op,
            filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
          }}
        >
          <Phone t={t}>
            <Screen t={t} f={f} fps={fps} />
          </Phone>
        </div>
      </AbsoluteFill>
      <Chip t={t} f={f} fps={fps} at={6.15} label="Less drop-off" icon="down" x={150} y={612} from={-1} />
      <Chip t={t} f={f} fps={fps} at={7.3} label="More completed orders" icon="up" x={505} y={1052} from={1} />
    </AbsoluteFill>
  );
};

export const HubBoxConfirm: React.FC = () => (
  <CameraMotionBlur shutterAngle={180} samples={8}>
    <Scene />
  </CameraMotionBlur>
);
