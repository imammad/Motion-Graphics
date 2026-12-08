/**
 * HubBox Video 11, comp 05: "Every part of our front end is obsessively designed (1.74),
 * down to the detail (2.74) that actually converts (4.22-4.9)." Real HubBox screens + a clear Confirm tap.
 *   0.08  phone rises on the real pickup map
 *   0.95  Martin's store card slides up
 *   1.75  pink focus walks the details: store + distance, then the location photo
 *   3.05  finger travels to Confirm, presses at 3.62: press, ripple, pink "Confirmed"
 *   4.05  page pushes to checkout, "Your Pickup Point" rings pink with a check
 * 1080x1920, 60 fps, 330 frames (first 0.083 s is the original live-action tail, laid on in post).
 */
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { Bg, Check, Finger, lerp, OUT, p, Phone, PINK, Ripple, SH, SW } from "./HubBoxConfirm";

const C = SW / 1170; // walkthrough frame scale
const CARD_Y = 1262; // top of the store card in the walkthrough frame
const BTN = { x0: 46, x1: 1124, y0: 2367, y1: 2468 };

const Screen: React.FC<{ t: number; f: number; fps: number }> = ({ t, f, fps }) => {
  const card = spring({ frame: f - 0.95 * fps, fps, config: { damping: 24, stiffness: 120, mass: 1 } });
  // focus box: store header -> photo
  const fA = { y0: 1290, y1: 1440 };
  const fB = { y0: 1490, y1: 2300 };
  const fk = p(t, 2.35, 2.8);
  const fy0 = lerp(fA.y0, fB.y0, fk);
  const fy1 = lerp(fA.y1, fB.y1, fk);
  const focusOp = p(t, 1.7, 1.95) * (1 - p(t, 3.0, 3.25));

  const bx = ((BTN.x0 + BTN.x1) / 2) * C;
  const by = ((BTN.y0 + BTN.y1) / 2) * C;
  const press = p(t, 3.58, 3.68) * (1 - p(t, 3.76, 3.92));
  const confirmed = p(t, 3.72, 3.87);
  const ripple = interpolate(t, [3.66, 4.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: OUT });
  const a = p(t, 3.0, 3.58, Easing.bezier(0.25, 0.1, 0.25, 1));
  const fx = lerp(SW * 0.72, bx + 60, a);
  const fy = lerp(SH + 80, by + 4, a);
  const fop = p(t, 3.0, 3.2) * (1 - p(t, 4.0, 4.2));

  const push = p(t, 4.05, 4.55, Easing.bezier(0.3, 0, 0, 1));
  const ring2 = p(t, 4.45, 4.8, OUT);
  const badge = spring({ frame: f - 4.6 * fps, fps, config: { damping: 12, stiffness: 170 } });
  const c2 = { x: 40 * C, y: 1890 * C, w: 1090 * C, h: 340 * C };
  const cardShift = (1 - card) * (2532 - CARD_Y) * C;

  return (
    <div style={{ position: "absolute", inset: 0, background: "#fff", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${-push * SW * 0.3}px)`, filter: `brightness(${1 - 0.1 * push})` }}>
        <Img src={staticFile("hbux/wk_2.2.png")} style={{ position: "absolute", left: 0, top: 0, width: SW, height: 2532 * C }} />
        {/* store card slides up */}
        <div style={{ position: "absolute", left: 0, top: CARD_Y * C + cardShift, width: SW, height: (2532 - CARD_Y) * C, overflow: "hidden", boxShadow: "0 -10px 30px rgba(0,0,0,0.12)" }}>
          <Img src={staticFile("hbux/wk_3.0.png")} style={{ position: "absolute", left: 0, top: -CARD_Y * C, width: SW, height: 2532 * C }} />
          {/* focus box */}
          <div
            style={{
              position: "absolute",
              left: 10,
              width: SW - 20,
              top: (fy0 - CARD_Y) * C - 6,
              height: (fy1 - fy0) * C + 12,
              borderRadius: 14,
              border: `3px solid ${PINK}`,
              background: "rgba(239,41,106,0.05)",
              boxShadow: "0 0 0 6px rgba(239,41,106,0.12)",
              opacity: focusOp,
            }}
          />
          {/* Confirm button: press -> pink Confirmed */}
          <div
            style={{
              position: "absolute",
              left: BTN.x0 * C,
              top: (BTN.y0 - CARD_Y) * C,
              width: (BTN.x1 - BTN.x0) * C,
              height: (BTN.y1 - BTN.y0) * C,
              borderRadius: 6,
              overflow: "hidden",
              transform: `scale(${1 - 0.05 * press + 0.025 * Math.sin(Math.PI * confirmed)})`,
              boxShadow: confirmed > 0 ? `0 10px 26px rgba(239,41,106,${0.5 * confirmed})` : undefined,
            }}
          >
            <Img src={staticFile("hbux/wk_3.0.png")} style={{ position: "absolute", left: -BTN.x0 * C, top: -BTN.y0 * C, width: SW, height: 2532 * C, filter: `brightness(${1 - 0.25 * press})` }} />
            <div style={{ position: "absolute", inset: 0, background: PINK, opacity: confirmed, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, color: "#fff", fontFamily: "Satoshi, sans-serif", fontWeight: 700, fontSize: 24 }}>
              <Check size={26} />
              Confirmed
            </div>
          </div>
        </div>
        <Ripple x={bx} y={by} k={ripple} />
        <Finger x={fx} y={fy} press={press} op={fop} />
      </div>
      {push > 0 ? (
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - push) * SW}px)`, boxShadow: "-20px 0 40px rgba(0,0,0,0.15)" }}>
          <Img src={staticFile("hbux/confirmed.png")} style={{ position: "absolute", left: 0, top: 0, width: SW, height: 2532 * C }} />
          {ring2 > 0 ? (
            <div style={{ position: "absolute", left: c2.x - 6, top: c2.y - 6, width: c2.w + 12, height: c2.h + 12, borderRadius: 16, border: `3px solid ${PINK}`, boxShadow: `0 0 0 ${8 * ring2}px rgba(239,41,106,0.14)`, opacity: ring2 }} />
          ) : null}
          <div style={{ position: "absolute", left: c2.x + c2.w - 26, top: c2.y - 26, width: 48, height: 48, borderRadius: 24, background: PINK, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${Math.max(0, badge)})`, boxShadow: "0 6px 16px rgba(239,41,106,0.45)" }}>
            <Check size={30} />
          </div>
        </div>
      ) : null}
    </div>
  );
};

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const te = Math.max(0, t - 0.08);
  const enter = spring({ frame: te * fps, fps, config: { damping: 26, stiffness: 90, mass: 1.1 } });
  const blur = interpolate(te, [0, 0.45], [14, 0], { extrapolateRight: "clamp", easing: OUT });
  const op = interpolate(te, [0, 0.25], [0, 1], { extrapolateRight: "clamp" });
  const ry = interpolate(t, [0, 5.5], [-10, 7], { easing: Easing.bezier(0.3, 0, 0.4, 1) });
  const rx = 5 - 3 * p(t, 0, 5.5, Easing.bezier(0.3, 0, 0.4, 1));
  const float = Math.sin(t * 1.4) * 5;
  // push in toward Confirm (bottom of the screen), then ease back for the payoff
  const zk = p(t, 2.9, 3.55) * (1 - p(t, 4.05, 4.6));
  const scale = interpolate(enter, [0, 1], [0.66, 0.79]) + 0.12 * zk;
  const y = interpolate(enter, [0, 1], [520, 0]) + float - 60 * zk;
  const title = p(t, 0.15, 0.7, OUT);
  const sub = p(t, 2.7, 3.2, OUT);

  return (
    <AbsoluteFill style={{ background: "#0a0916", overflow: "hidden" }}>
      <Bg />
      <div style={{ position: "absolute", top: 105, width: "100%", textAlign: "center", lineHeight: 1.1, fontFamily: "Satoshi, sans-serif", fontWeight: 700, color: "#fff" }}>
        <div style={{ fontSize: 76, letterSpacing: -1, opacity: title, transform: `translateY(${(1 - title) * 24}px)`, filter: title < 1 ? `blur(${(1 - title) * 10}px)` : undefined }}>Obsessively designed</div>
        <div style={{ fontSize: 36, marginTop: 2, color: "rgba(255,255,255,0.72)", opacity: sub, transform: `translateY(${(1 - sub) * 16}px)` }}>
          down to the detail that <span style={{ color: PINK }}>converts</span>
        </div>
      </div>
      <AbsoluteFill style={{ perspective: 2600, alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            transform: `translateY(${y + 40}px) scale(${scale}) rotateX(${rx}deg) rotateY(${ry}deg)`,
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
    </AbsoluteFill>
  );
};

export const HubBoxConfirm05: React.FC = () => (
  <CameraMotionBlur shutterAngle={180} samples={8}>
    <Scene />
  </CameraMotionBlur>
);
