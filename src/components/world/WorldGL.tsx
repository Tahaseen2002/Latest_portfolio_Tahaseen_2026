"use client";

// The painting as a scene with a camera.
// - Focusing a place flies the camera in: a smooth eased dolly.
// - On capable computers three.js draws it (day/night switch in a shader).
//   Until it is ready, and in lite mode, the same camera moves the plain picture
//   instead, so a slow computer sees the same flight without the 3D work.
// - It only draws when something moved, and rests when it is covered or off screen.
// - If the frames turn out slow, it lowers the resolution, then switches to lite.
// - HTML overlays (place labels, signpost, birds) are projected from the camera,
//   so they stay glued to the buildings while it moves.

import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";
import { goLite, isLite } from "./perf";

export type Anchor = { el: HTMLElement; x: number; y: number; scale?: boolean; placed?: boolean }; // x/y = % of the image

type Props = {
  day: string;
  night: string;
  aspect: number; // image width / height
  focus: { x: number; y: number; side?: "left" | "right" } | null; // % of the image (+ which side the card is on), or null for the overview
  anchors: React.RefObject<Map<string, Anchor>>;
  birds: React.RefObject<{ el: HTMLElement; top: number; dur: number; delay: number; dir: number; size: number }[]>;
  scrollZoom: MotionValue<number>; // 0..1 "fly in" amount from scrolling
  phone: boolean;
};

const FOV = 32;
const ZOOM = 1.38; // how much closer the camera gets to a place (gentle, like the reference)

export default function WorldGL({ day, night, aspect, focus, anchors, birds, scrollZoom, phone }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const focusRef = useRef(focus);
  const phoneRef = useRef(phone);
  focusRef.current = focus;
  phoneRef.current = phone;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    const world = el.closest(".world");
    const posters = [...el.querySelectorAll<HTMLElement>(".gl-poster")];

    const PW = 16;
    const PH = PW / aspect;
    const tanHalf = Math.tan((FOV / 2) * (Math.PI / 180));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const isNight = () => {
      const t = document.documentElement.dataset.theme;
      return t ? t === "dark" : darkQuery.matches;
    };
    let night3d = isNight();
    let dirty = true; // something other than the camera changed: draw again

    // ---- three.js, added on top once the page is up and running ----
    type GL = { draw: (x: number, y: number, z: number) => void; size: () => void; coarser: () => boolean; dispose: () => void };
    let gl: GL | null = null;
    const startGL = async () => {
      if (disposed || isLite() || phoneRef.current) return; // on phones the plain picture looks the same and saves data
      const canvas = document.createElement("canvas");
      // (the canvas keeps its picture, because it isn't redrawn while nothing moves)
      // Refuses graphics that would run on the processor: those machines get lite mode
      const context = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true, failIfMajorPerformanceCaveat: true });
      const info = context?.getExtension("WEBGL_debug_renderer_info");
      const card = info ? String(context!.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
      if (!context || /swiftshader|llvmpipe|software|basic render/i.test(card)) return goLite();
      const picture = async (url: string) => {
        const file = await (await fetch(url)).blob();
        return createImageBitmap(file, { imageOrientation: "flipY" }); // unpacked away from the main thread
      };
      const [THREE, dayImg, nightImg] = await Promise.all([import("three"), picture(day), picture(night || day)]);
      if (disposed || isLite()) return;

      const renderer = new THREE.WebGLRenderer({ canvas, context });
      renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // pass the painting's colours straight through
      // more pixels than the painting has would be wasted work
      let ratio = Math.min(window.devicePixelRatio, 2, Math.max(1, dayImg.width / el.clientWidth));
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
      const tex = (img: ImageBitmap) => {
        const t = new THREE.Texture(img);
        t.colorSpace = THREE.NoColorSpace;
        t.flipY = false; // already flipped
        t.anisotropy = 4;
        t.needsUpdate = true;
        renderer.initTexture(t);
        return t;
      };
      const uniforms = { uDay: { value: tex(dayImg) }, uNight: { value: tex(nightImg) }, uMix: { value: 0 } };
      const material = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader:
          "uniform sampler2D uDay; uniform sampler2D uNight; uniform float uMix; varying vec2 vUv; void main(){ gl_FragColor = mix(texture2D(uDay, vUv), texture2D(uNight, vUv), uMix); }",
      });
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), material);
      scene.add(plane);
      const size = () => {
        renderer.setPixelRatio(ratio);
        renderer.setSize(W, H, false);
        camera.aspect = W / H;
        camera.updateProjectionMatrix();
      };
      size();
      gl = {
        size,
        draw: (x, y, z) => {
          uniforms.uMix.value = night3d ? 1 : 0;
          camera.position.set(x, y, z);
          renderer.render(scene, camera);
          if (!canvas.isConnected) {
            el.appendChild(canvas);
            el.classList.add("gl-ready");
          }
        },
        coarser: () => {
          if (ratio <= 1) return false;
          ratio = 1;
          size();
          return true;
        },
        dispose: () => {
          el.classList.remove("gl-ready");
          uniforms.uDay.value.dispose();
          uniforms.uNight.value.dispose();
          material.dispose();
          plane.geometry.dispose();
          renderer.dispose();
          renderer.forceContextLoss();
          canvas.remove();
        },
      };
      canvas.addEventListener("webglcontextlost", () => {
        const g = gl;
        gl = null;
        dirty = true;
        g?.dispose();
      });
      dirty = true;
    };
    // After the page has loaded and gone quiet: 3D, or just the other theme's picture
    let idle: ReturnType<typeof setTimeout>;
    const whenQuiet = () => {
      idle = setTimeout(() => {
        el.classList.add("warm");
        void startGL().catch(() => {});
      }, 1200);
    };
    if (document.readyState === "complete") whenQuiet();
    else window.addEventListener("load", whenQuiet, { once: true });

    // switch instantly with the theme (the circular reveal animates it)
    const onTheme = () => {
      night3d = isNight();
      dirty = true;
      if (gl) gl.draw(shown.x, shown.y, shown.z); // before the reveal takes its picture
    };
    const mo = new MutationObserver(onTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    darkQuery.addEventListener("change", onTheme);

    // ---- sizing ----
    let W = 1;
    let H = 1;
    let coverAt = Infinity; // scroll position where the next sheet hides the painting
    const resize = () => {
      W = el.clientWidth || 1;
      H = el.clientHeight || 1;
      const sheet = document.getElementById("story");
      coverAt = sheet ? sheet.getBoundingClientRect().top + window.scrollY : Infinity;
      const px = H / (2 * coverZ() * tanHalf);
      posters.forEach((p) => {
        p.style.width = `${PW * px}px`;
        p.style.height = `${PH * px}px`;
      });
      el.classList.add("posed");
      gl?.size();
      dirty = true;
    };

    // ---- camera framing ----
    const toWorld = (px: number, py: number) => ({ x: (px / 100 - 0.5) * PW, y: (0.5 - py / 100) * PH });
    const coverZ = () => Math.min(PH, PW / (W / H)) / (2 * tanHalf);
    const clampView = (x: number, y: number, z: number) => {
      const vh = 2 * z * tanHalf;
      const vw = vh * (W / H);
      const mx = Math.max(0, (PW - vw) / 2);
      const my = Math.max(0, (PH - vh) / 2);
      return { x: Math.min(mx, Math.max(-mx, x)), y: Math.min(my, Math.max(-my, y)), z };
    };
    let pan = 0; // phone drag offset (world units)
    const baseView = () => {
      const z = coverZ();
      const vh = 2 * z * tanHalf;
      const vw = vh * (W / H);
      // crop more from the right and bottom, keeping the signpost and sky
      const x = -PW / 2 + vw / 2 + Math.max(0, PW - vw) * (phoneRef.current ? 0.5 : 0.3) + pan;
      const y = PH / 2 - vh / 2 - Math.max(0, PH - vh) * 0.15;
      return clampView(x, y, z);
    };
    const focusView = (f: { x: number; y: number; side?: "left" | "right" }) => {
      const z = coverZ() / ZOOM;
      const vh = 2 * z * tanHalf;
      const vw = vh * (W / H);
      const p = toWorld(f.x, f.y);
      // put the place beside the card (card on the left → place at 66%; card on the right → 34%);
      // on phones, centred near the top
      const sx = phoneRef.current ? 0.5 : f.side === "right" ? 0.34 : 0.66;
      const sy = phoneRef.current ? 0.32 : 0.55;
      return clampView(p.x - (sx - 0.5) * vw, p.y + (sy - 0.5) * vh, z);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // ---- flight between views ----
    const cur = { ...baseView() };
    let from = { ...cur };
    let to = { ...cur };
    let shown = { x: NaN, y: NaN, z: NaN }; // the camera as last drawn
    let t0 = 0;
    let dur = 1;
    let lastKey = "base";
    const ease = (t: number) => 1 - Math.pow(1 - t, 4); // quick start, long soft landing
    const startFlight = (target: { x: number; y: number; z: number }, now: number) => {
      from = { ...cur };
      to = { ...target };
      t0 = now;
      const dist = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
      dur = reduce ? 1 : Math.min(1050, 700 + dist * 35);
    };

    // ---- mouse parallax & phone drag ----
    let mxT = 0;
    let myT = 0;
    let mx = 0;
    let my = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mxT = e.clientX / W - 0.5; // the painting fills the window
      myT = e.clientY / H - 0.5;
    };
    let drag: { x: number; pan: number } | null = null;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || focusRef.current) return;
      drag = { x: e.clientX, pan };
    };
    const onDrag = (e: PointerEvent) => {
      if (!drag) return;
      const vw = 2 * coverZ() * tanHalf * (W / H);
      // keep the view inside the picture
      const x0 = -PW / 2 + vw / 2 + Math.max(0, PW - vw) * 0.5;
      const lim = Math.max(0, (PW - vw) / 2);
      pan = Math.min(lim - x0, Math.max(-lim - x0, drag.pan - ((e.clientX - drag.x) / W) * vw));
    };
    const onUp = () => (drag = null);
    window.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onDrag, { passive: true });
    window.addEventListener("pointerup", onUp);

    // ---- is it slow? looks at the frames in which 3D was drawn back to back ----
    let times: number[] = [];
    let lastDrawn = 0;
    const watch = (now: number) => {
      const d = now - lastDrawn;
      lastDrawn = now;
      if (d > 200) return; // a pause, not a slow frame
      times.push(d);
      if (times.length < 50) return;
      const middle = times.sort((a, b) => a - b)[25];
      times = [];
      if (middle < 24 || gl!.coarser()) return;
      goLite();
      gl!.dispose();
      gl = null;
      dirty = true;
    };

    // ---- the loop ----
    let raf = 0;
    let running = false;
    const t00 = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (document.documentElement.classList.contains("place-open")) return; // a story page covers everything
      const lite = isLite();
      const f = focusRef.current;
      const key = f ? `${f.x},${f.y}` : "base";
      if (key !== lastKey) {
        lastKey = key;
        startFlight(f ? focusView(f) : baseView(), now);
      }
      // follow a moving base (resize / scroll / drag) when not flying
      const t = Math.min(1, (now - t0) / dur);
      if (t >= 1) to = f ? focusView(f) : baseView();
      const k = ease(t);
      // after arriving, keep drifting in very slowly (a living camera, not a frozen one)
      const drift = f && !reduce && !lite ? Math.min(1, Math.max(0, now - t0 - dur) / 14000) : 0;
      const driftK = 1 - Math.pow(1 - drift, 2);
      cur.x = from.x + (to.x - from.x) * k;
      cur.y = from.y + (to.y - from.y) * k;
      cur.z = (from.z + (to.z - from.z) * k) * (1 - 0.045 * driftK);

      // mouse sway and scroll fly-in
      const gx = lite ? 0 : mxT;
      const gy = lite ? 0 : myT;
      mx = Math.abs(gx - mx) < 0.002 ? gx : mx + (gx - mx) * 0.05;
      my = Math.abs(gy - my) < 0.002 ? gy : my + (gy - my) * 0.05;
      const z = cur.z * (1 - 0.09 * scrollZoom.get());
      const vh = 2 * z * tanHalf;
      const vw = vh * (W / H);
      const sway = f ? 0.25 : 1;
      // clamp the FINAL view so it never looks past the painting's edges
      const cam = clampView(cur.x + mx * vw * 0.012 * sway, cur.y - my * vh * 0.012 * sway, z);
      const moved = dirty || cam.x !== shown.x || cam.y !== shown.y || cam.z !== shown.z;

      const ppu = H / (2 * cam.z * tanHalf); // pixels per world unit at the painting
      const s = ppu / (H / (2 * coverZ() * tanHalf));
      if (moved) {
        dirty = false;
        shown = cam;
        if (gl) {
          gl.draw(cam.x, cam.y, cam.z);
          watch(now);
        } else {
          const tr = `translate3d(${W / 2 - (cam.x + PW / 2) * ppu}px, ${H / 2 - (PH / 2 - cam.y) * ppu}px, 0) scale(${s})`;
          posters.forEach((p) => (p.style.transform = tr));
        }
      }
      // the HTML overlays, on the buildings
      anchors.current?.forEach((a) => {
        if (!moved && a.placed) return;
        a.placed = true;
        const w = toWorld(a.x, a.y);
        a.el.style.transform = `translate3d(${W / 2 + (w.x - cam.x) * ppu}px, ${H / 2 - (w.y - cam.y) * ppu}px, 0)${a.scale ? ` scale(${s})` : ""}`;
      });
      if (night3d || reduce) return; // the birds only fly by day
      const secs = (now - t00) / 1000;
      const near = H / (2 * (cam.z - 0.4) * tanHalf); // a little in front of the painting
      birds.current?.forEach((b) => {
        const p = (((secs - b.delay) / b.dur) % 1 + 1) % 1;
        const bx = b.dir > 0 ? -PW / 2 - 0.6 + p * (PW + 1.2) : PW / 2 + 0.6 - p * (PW + 1.2);
        const by = (0.5 - b.top / 100) * PH + Math.sin(secs * 1.3 + b.delay) * 0.08;
        b.el.style.transform = `translate3d(${W / 2 + (bx - cam.x) * near}px, ${H / 2 - (by - cam.y) * near}px, 0) scale(${s})`;
      });
    };
    // Rest when the paper sheet has slid over the painting
    const check = () => {
      const visible = window.scrollY < coverAt;
      if (visible === running) return;
      running = visible;
      world?.classList.toggle("is-off", !visible);
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(loop);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });

    return () => {
      disposed = true;
      clearTimeout(idle);
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      darkQuery.removeEventListener("change", onTheme);
      window.removeEventListener("load", whenQuiet);
      window.removeEventListener("scroll", check);
      window.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onDrag);
      window.removeEventListener("pointerup", onUp);
      gl?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day, night, aspect]);

  return (
    <div ref={host} className="world-gl" aria-hidden="true">
      <div className="gl-poster art-day" style={{ backgroundImage: `url(${day})` }} />
      {night && <div className="gl-poster art-night" style={{ backgroundImage: `url(${night})` }} />}
    </div>
  );
}
