"use client";

import { useEffect, useRef } from "react";

/*
  WebGL backdrop for the hero: the crimson field drawn as glossy car paint, with soft bands of
  light gliding slowly across it, the way a showroom light moves over a bonnet, and three thin
  ambient-light strips (warm white / soft red, never rainbow) with a pulse running along them.

  Kept light on purpose: plain WebGL (no library), one small fragment shader, drawn at reduced
  resolution and at most ~30 frames a second, and only while the hero is on screen and the tab is
  visible. Phones with few cores / little memory (html.lowfx), reduced motion, or no WebGL keep the
  CSS gradient underneath, which looks the same standing still.
*/

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision mediump float;
uniform vec2 r;
uniform float t;
uniform float lines;

float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), u.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int k = 0; k < 4; k++){ v += a * n(p); p *= 2.03; a *= 0.5; } return v; }

void main(){
  vec2 uv = gl_FragCoord.xy / r;
  vec2 q = vec2(uv.x * r.x / r.y, uv.y);
  float s = t * 0.05;

  // slow, liquid warp: the surface the light travels over
  float w = fbm(q * 1.35 + vec2(s, -s * 0.7));
  float w2 = fbm(q * 2.1 - vec2(s * 0.6, s) + w);

  // long diagonal light bands, bent by the warp
  float band = sin((q.x * 1.25 + q.y * 0.85) * 3.2 + w2 * 3.4 - t * 0.22);
  float light = smoothstep(0.35, 1.0, band);
  float spec = pow(smoothstep(0.82, 1.0, band), 3.0);

  vec3 deep = vec3(0.30, 0.04, 0.07);
  vec3 base = vec3(0.675, 0.141, 0.196);
  vec3 hi   = vec3(0.86, 0.27, 0.31);

  // brighter toward the photos (right), deeper toward the bottom-left corner
  float field = smoothstep(-0.15, 1.1, uv.x * 0.75 + uv.y * 0.45 + (w - 0.5) * 0.5);
  vec3 col = mix(deep, base, field);
  col = mix(col, hi, light * 0.32 * field);
  col += vec3(1.0, 0.82, 0.84) * spec * 0.10;

  // ambient-light strips: thin warm-white lines with a soft glow; a brighter pulse travels along
  // each one slowly, like the LED strip in a door panel
  for (int i = 0; i < 3; i++){
    float fi = float(i);
    float c = 0.18 + fi * 0.36;
    float yy = c + 0.045 * sin(q.x * 1.7 + fi * 2.1 + t * 0.09) - 0.16 * q.x;
    float dpx = abs(q.y - yy) * r.y;
    float g = exp(-dpx * dpx / 1.2) * 0.85 + exp(-dpx * dpx / 70.0) * 0.22;
    float ph = fract(q.x * 0.32 - t * 0.055 + fi * 0.37);
    float pulse = smoothstep(0.0, 0.45, ph) * smoothstep(1.0, 0.55, ph);
    vec3 tint = mix(vec3(1.0, 0.93, 0.92), vec3(1.0, 0.62, 0.66), fi * 0.5);
    col += tint * g * (0.22 + 0.78 * pulse) * 0.55 * lines;
  }

  // soft vignette
  vec2 v = uv - 0.5;
  col *= 1.0 - dot(v, v) * 0.55;
  gl_FragColor = vec4(col, 1.0);
}`;

export default function PaintShader() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const root = document.documentElement;
    if (root.classList.contains("lowfx") || root.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = cv.getContext("webgl", { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "low-power" });
    if (!gl) return;

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vs = sh(gl.VERTEX_SHADER, VERT);
    const fs = sh(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(prog, "r");
    const uT = gl.getUniformLocation(prog, "t");
    const uL = gl.getUniformLocation(prog, "lines");

    // the picture is soft anyway: half resolution is plenty and costs a quarter of the work
    const scale = 0.5;
    const size = () => {
      const w = Math.max(1, Math.round(cv.clientWidth * scale));
      const h = Math.max(1, Math.round(cv.clientHeight * scale));
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uR, w, h);
      // the light lines run behind the text on phones, where they get busy: there the photo's LED strip does that job
      gl.uniform1f(uL, cv.clientWidth > 900 ? 1 : 0);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);

    let raf = 0;
    let last = 0;
    let onScreen = true;
    const t0 = performance.now() - 20000; // start mid-flow, not from a blank frame
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 33) return; // ~30 fps is plenty for something this slow
      last = now;
      gl.uniform1f(uT, (now - t0) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!cv.classList.contains("is-on")) cv.classList.add("is-on");
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (onScreen && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      run();
    });
    io.observe(cv);
    document.addEventListener("visibilitychange", run);
    run();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", run);
    };
  }, []);

  return <canvas ref={ref} className="hero-paint" aria-hidden />;
}
