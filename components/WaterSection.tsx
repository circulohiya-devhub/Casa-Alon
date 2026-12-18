"use client";

import { useEffect, useRef, type CSSProperties } from "react";

// The section right after the header: as the visitor scrolls on from the
// header, a wave washes in from the right edge of the screen and sweeps to
// the left over the cream "sand" (the colour the header's mist ends on),
// until the screen is all sea. Then the statement fades in over the water,
// and the sea ripples wherever the visitor's pointer or finger moves.
//
// How it works: the section is 2 screens tall and the picture stays stuck to
// the screen, so the scroll position drives the wave across. The water is
// drawn live in the browser (WebGL), so it keeps moving; the ripples are a
// small wave simulation.
//
// Fallbacks: with reduced motion the section is one screen showing the sea,
// still; with no WebGL or no JavaScript it shows a painted gradient of the
// sea. The text always shows.

type Vars = CSSProperties & Record<`--${string}`, string | number>;

const LINE = "You only get this trip once. We just try to stay out of the way.";
const WAVE_END = 0.7; // the wave has crossed the screen by this share of the scroll
const CELL = 4; // ripple simulation: one cell per 4 screen pixels

const VERT = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

// Ripples: each cell keeps its height (r) and last height (g).
const SIM = `#version 300 es
precision highp float;
uniform sampler2D uPrev;
uniform vec2 uSize;
uniform vec4 uDrops[8];
uniform int uCount;
out vec4 o;
void main() {
  vec2 px = gl_FragCoord.xy;
  vec2 t = 1.0 / uSize;
  vec2 uv = px * t;
  vec4 s = texture(uPrev, uv);
  float n = texture(uPrev, uv + vec2(t.x, 0.0)).r + texture(uPrev, uv - vec2(t.x, 0.0)).r
          + texture(uPrev, uv + vec2(0.0, t.y)).r + texture(uPrev, uv - vec2(0.0, t.y)).r;
  float h = (n * 0.5 - s.g) * 0.985;
  for (int i = 0; i < 8; i++) {
    if (i >= uCount) break;
    vec2 d = px - uDrops[i].xy;
    h += uDrops[i].z * exp(-dot(d, d) / (uDrops[i].w * uDrops[i].w));
  }
  o = vec4(h, s.r, 0.0, 1.0);
}`;

const RENDER = `#version 300 es
precision highp float;
uniform vec2 uRes;      // canvas size in pixels
uniform float uScale;   // canvas pixels per screen pixel
uniform float uTime;
uniform float uWave;    // 0 = wave just entering on the right, 1 = it has crossed the screen
uniform sampler2D uSim;
uniform float uHasSim;
out vec4 o;

const vec3 CREAM = vec3(0.980, 0.965, 0.933);
const vec3 WET = vec3(0.900, 0.875, 0.815);
const vec3 WHITE = vec3(0.965, 0.985, 0.995);

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.02 + vec2(17.1, 9.3); a *= 0.5; }
  return v;
}

// The sea seen from above. d = distance behind the wave's front edge.
vec3 sea(vec2 p, float d, float t, vec2 sg, float sim) {
  float h = fbm(p * 0.010 + vec2(t * 0.06, -t * 0.03)) + 0.5 * fbm(p * 0.028 + vec2(-t * 0.05, t * 0.07));
  vec3 n = normalize(vec3(-dFdx(h) * 5.0 - sg.x * 1.1, dFdy(h) * 5.0 + sg.y * 1.1, 1.0));

  vec3 shallow = vec3(0.36, 0.78, 0.79), mid = vec3(0.15, 0.58, 0.64), deep = vec3(0.08, 0.40, 0.46);
  vec3 c = mix(shallow, mid, smoothstep(40.0, 520.0, d));
  c = mix(c, deep, smoothstep(400.0, 1300.0, d));

  float cn = fbm(p * 0.018 + n.xy * 1.5 + vec2(t * 0.05));
  c += pow(1.0 - abs(sin(cn * 14.0)), 6.0) * 0.10 * (1.0 - smoothstep(300.0, 1400.0, d));

  vec3 L = normalize(vec3(0.4, 0.5, 0.8));
  c *= 0.86 + 0.24 * dot(n, L);
  c += pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 60.0) * 0.35;
  return c + sim * 0.25;
}

void main() {
  vec2 f = gl_FragCoord.xy / uScale;  // screen px, from the bottom left
  float W = uRes.x / uScale, H = uRes.y / uScale;
  vec2 p = vec2(f.x, H - f.y);        // screen px, from the top left
  float t = uTime;

  // Ripples under the pointer.
  float sim = 0.0;
  vec2 sg = vec2(0.0);
  if (uHasSim > 0.5) {
    vec2 uv = p / vec2(W, H);
    vec2 tx = 1.0 / vec2(textureSize(uSim, 0));
    sim = texture(uSim, uv).r;
    sg = vec2(texture(uSim, uv + vec2(tx.x, 0.0)).r - texture(uSim, uv - vec2(tx.x, 0.0)).r,
              texture(uSim, uv + vec2(0.0, tx.y)).r - texture(uSim, uv - vec2(0.0, tx.y)).r);
  }

  // Where the wave's front edge is on this row: it travels from right to
  // left as uWave goes from 0 to 1, and is never a straight line. Its shape
  // shifts slowly, and it laps back and forth a little even when the page
  // is still.
  float e = uWave * uWave * (3.0 - 2.0 * uWave);
  float front = W * (1.02 - 1.28 * e)
              + (fbm(vec2(p.y * 0.0035, t * 0.12)) - 0.5) * W * 0.16
              + sin(p.y * 0.012 + t * 0.9) * 10.0
              + sin(t * 0.8) * 14.0;
  float d = p.x - front; // > 0: under water

  // Dry sand ahead of the wave, darker where the wave has just wetted it.
  float grain = noise(p * 0.9) * 0.025 + fbm(p * 0.02) * 0.03;
  vec3 sand = mix(CREAM, WET, smoothstep(-70.0, 0.0, d) * 0.8) - grain * 0.5;

  vec3 c;
  if (d < 0.0) {
    c = sand;
  } else {
    // Shallow, clear water at the front shows the sand through it.
    vec3 water = sea(p, d, t, sg, sim);
    float clear = 1.0 - smoothstep(0.0, 190.0, d);
    c = mix(water, mix(sand, vec3(0.62, 0.86, 0.84), 0.55), clear * 0.75);

    // Lace of foam behind the front, moving with the wave.
    float lace = fbm(vec2(p.x * 0.018 + t * 0.15, p.y * 0.022) + vec2(front * 0.004, 0.0));
    float laceMask = 1.0 - smoothstep(30.0, 340.0, d);
    c = mix(c, WHITE, smoothstep(0.52, 0.72, lace) * laceMask * 0.85);
  }

  // The breaking crest: a band of rolling, brighter water just behind the
  // front, topped by thick, frothy foam that's broken up here and there.
  float edgeNoise = fbm(vec2(p.y * 0.03, t * 0.6)) * 18.0;
  float roll = exp(-pow((d - 55.0) / 45.0, 2.0));
  c += vec3(0.07, 0.12, 0.10) * roll * step(0.0, d);
  float froth = smoothstep(0.32, 0.68, fbm(p * 0.07 + vec2(t * 0.9, t * 0.4)));
  float crest = exp(-pow((d - 10.0 - edgeNoise * 0.5) / (16.0 + edgeNoise * 0.6), 2.0));
  float line = exp(-pow((d - 4.0) / 6.0, 2.0));
  c = mix(c, WHITE, clamp(line * 1.1 + crest * (0.55 + 0.6 * froth), 0.0, 1.0));
  // A soft shadow on the sand just ahead of it.
  c *= 1.0 - 0.10 * exp(-pow((d + 18.0) / 22.0, 2.0));

  // Bottom: the sea washes up onto a cream shore, leading into the next
  // section. The waterline is uneven and laps up and down, with lacy foam
  // along it.
  float shoreY = H - 95.0
               + (fbm(vec2(p.x * 0.004, t * 0.15)) - 0.5) * 110.0
               + sin(p.x * 0.011 + t * 0.7) * 10.0
               + sin(t * 0.9) * 8.0;
  if (d > 0.0) {
    float sd = p.y - shoreY; // > 0: on the shore
    float lace = smoothstep(0.5, 0.7, fbm(vec2(p.x * 0.02 + t * 0.1, p.y * 0.03 - t * 0.2)));
    c = mix(c, WHITE, lace * (1.0 - smoothstep(-120.0, -10.0, -sd)) * smoothstep(-130.0, -20.0, sd) * 0.8);
    c = mix(c, WHITE, exp(-pow((sd + 4.0) / 10.0, 2.0)));
    c = mix(c, mix(WET, CREAM, smoothstep(0.0, 80.0, sd)), smoothstep(0.0, 12.0, sd));
  }

  o = vec4(c, 1.0);
}`;

function compile(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const prog = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || "shader");
    gl.attachShader(prog, sh);
  }
  gl.bindAttribLocation(prog, 0, "p");
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || "link");
  return prog;
}

export default function WaterSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const animate = document.documentElement.classList.contains("motion");

    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return; // the painted gradient behind the canvas stays
    let render: WebGLProgram, sim: WebGLProgram;
    try {
      render = compile(gl, VERT, RENDER);
      sim = compile(gl, VERT, SIM);
    } catch {
      return;
    }
    canvas.dataset.live = "";

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const u = (prog: WebGLProgram, name: string) => gl.getUniformLocation(prog, name);
    const R = {
      res: u(render, "uRes"), scale: u(render, "uScale"), time: u(render, "uTime"), wave: u(render, "uWave"),
      sim: u(render, "uSim"), hasSim: u(render, "uHasSim"),
    };
    const S = { prev: u(sim, "uPrev"), size: u(sim, "uSize"), drops: u(sim, "uDrops"), count: u(sim, "uCount") };

    // Ripple simulation needs half-float render targets; without them the
    // sea still moves, it just doesn't react to the pointer.
    const canRipple = animate && !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));
    let simW = 0, simH = 0, simIdx = 0;
    let simTex: WebGLTexture[] = [], simFbo: WebGLFramebuffer[] = [];
    const makeSim = (w: number, h: number) => {
      simTex.forEach((t) => gl.deleteTexture(t));
      simFbo.forEach((f) => gl.deleteFramebuffer(f));
      simTex = []; simFbo = [];
      simW = w; simH = h;
      for (let i = 0; i < 2; i++) {
        const tex = gl.createTexture()!;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const fbo = gl.createFramebuffer()!;
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        simTex.push(tex); simFbo.push(fbo);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    };

    // Layout, in screen px.
    let W = 0, H = 0, scale = 1;
    const layout = () => {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.9;
      canvas.width = Math.round(W * scale);
      canvas.height = Math.round(H * scale);
      if (canRipple) {
        const w = Math.max(8, Math.ceil(W / CELL));
        const h = Math.max(8, Math.ceil(H / CELL));
        if (w !== simW || h !== simH) makeSim(w, h);
      }
    };

    // How far the visitor has scrolled through the section, 0 to 1.
    const progress = () => {
      const box = section.getBoundingClientRect();
      const travel = section.offsetHeight - window.innerHeight;
      return travel > 0 ? Math.min(1, Math.max(0, -box.top / travel)) : 1;
    };
    // The wave starts coming in a little before the section pins, as the
    // header's mist leaves the screen.
    const waveAt = () => {
      if (!animate) return 1;
      const box = section.getBoundingClientRect();
      const before = Math.min(1, Math.max(0, 1 - box.top / window.innerHeight)) * 0.3;
      return Math.min(1, before + (progress() / WAVE_END) * 0.7);
    };

    // Drops waiting to go into the simulation: [x, y, strength, radius] in cells.
    const drops: number[][] = [];
    let last: { x: number; y: number } | null = null;
    const addDrop = (sx: number, sy: number, strength: number) => {
      if (!canRipple) return;
      drops.push([sx / CELL, sy / CELL, strength, 2.2]); // same top-down rows the picture reads
      if (drops.length > 24) drops.splice(0, drops.length - 24);
    };
    const onMove = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = e.clientX - box.left, y = e.clientY - box.top;
      if (last) {
        const dist = Math.hypot(x - last.x, y - last.y);
        const steps = Math.min(4, Math.ceil(dist / 12));
        for (let i = 1; i <= steps; i++) {
          addDrop(last.x + ((x - last.x) * i) / steps, last.y + ((y - last.y) * i) / steps, Math.min(0.35, 0.08 + dist * 0.006));
        }
      }
      last = { x, y };
    };
    const onLeave = () => (last = null);
    const onDown = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      addDrop(e.clientX - box.left, e.clientY - box.top, 1.0);
    };
    const host = canvas.parentElement!;
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerdown", onDown);

    // Statement fades in once the wave has washed most of the way across.
    const textIn = () => {
      const p = animate ? progress() : 1;
      section.style.setProperty("--t-text", Math.min(1, Math.max(0, (p - 0.5) / 0.35)).toFixed(4));
    };

    const step = () => {
      if (!canRipple || !simW) return;
      gl.useProgram(sim);
      gl.viewport(0, 0, simW, simH);
      gl.uniform2f(S.size, simW, simH);
      gl.uniform1i(S.prev, 0);
      gl.activeTexture(gl.TEXTURE0);
      for (let pass = 0; pass < 2; pass++) {
        const batch = pass === 0 ? drops.splice(0, 8) : [];
        const flat = new Float32Array(32);
        batch.forEach((d, i) => flat.set(d, i * 4));
        gl.uniform4fv(S.drops, flat);
        gl.uniform1i(S.count, batch.length);
        gl.bindTexture(gl.TEXTURE_2D, simTex[simIdx]);
        gl.bindFramebuffer(gl.FRAMEBUFFER, simFbo[1 - simIdx]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        simIdx = 1 - simIdx;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    };

    const draw = (time: number) => {
      gl.useProgram(render);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(R.res, canvas.width, canvas.height);
      gl.uniform1f(R.scale, scale);
      gl.uniform1f(R.time, time);
      gl.uniform1f(R.wave, waveAt());
      gl.uniform1f(R.hasSim, canRipple && simW ? 1 : 0);
      gl.uniform1i(R.sim, 0);
      gl.activeTexture(gl.TEXTURE0);
      if (canRipple && simW) gl.bindTexture(gl.TEXTURE_2D, simTex[simIdx]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    layout();
    textIn();

    let raf = 0, visible = false;
    const start = performance.now();
    const frame = () => {
      raf = 0;
      if (!visible) return;
      step();
      draw((performance.now() - start) / 1000);
      raf = requestAnimationFrame(frame);
    };

    // Reduced motion: one still picture of the sea, redrawn only when needed.
    const still = () => draw(12.0);
    const onScroll = () => {
      textIn();
      if (!animate) still();
    };
    const onResize = () => {
      layout();
      onScroll();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (animate && visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(section);
    if (!animate) still();

    return () => {
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
    };
  }, []);

  const words = LINE.split(" ");
  return (
    <section ref={sectionRef} data-water aria-label="You only get this trip once" className="water relative">
      {/* Painted stand-in for the live water (no WebGL or no JavaScript). */}
      <div className="sticky top-0 h-[100svh] min-h-[560px] touch-pan-y overflow-hidden bg-[linear-gradient(to_bottom,#faf6ee_0%,#6cc4c8_14%,#2a95a1_45%,#16707d_85%,#faf6ee_100%)]">
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
        <div className="pointer-events-none absolute inset-x-0 top-[42%] px-6">
          <p className="mx-auto max-w-4xl text-balance text-center font-serif text-[2.1rem] italic leading-[1.15] text-foam [text-shadow:0_2px_24px_rgb(10_50_56_/_0.55)] md:text-6xl">
            {words.map((word, i) => (
              <span key={i}>
                <span className="water-word" style={{ "--i": i, "--n": words.length } as Vars}>
                  {word}
                </span>
                {i < words.length - 1 ? " " : null}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
