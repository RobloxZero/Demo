import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';

type LiquidChromeHeroProps = {
  endpoint: string;
};

const vertexShader = [
  'attribute vec2 a_position;',
  'varying vec2 v_uv;',
  'void main() {',
  '  v_uv = a_position * 0.5 + 0.5;',
  '  gl_Position = vec4(a_position, 0.0, 1.0);',
  '}',
].join('\n');

const fragmentShader = [
  'precision highp float;',
  'uniform float u_time;',
  'uniform vec2 u_resolution;',
  'uniform vec2 u_pointer;',
  'varying vec2 v_uv;',
  '',
  'float hash(vec2 p) {',
  '  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);',
  '}',
  '',
  'float noise(vec2 p) {',
  '  vec2 i = floor(p);',
  '  vec2 f = fract(p);',
  '  f = f * f * (3.0 - 2.0 * f);',
  '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);',
  '}',
  '',
  'void main() {',
  '  vec2 uv = v_uv;',
  '  vec2 centered = uv - 0.5;',
  '  centered.x *= u_resolution.x / max(u_resolution.y, 1.0);',
  '  vec2 pointer = u_pointer - 0.5;',
  '  pointer.x *= u_resolution.x / max(u_resolution.y, 1.0);',
  '  float t = u_time * 0.16;',
  '  float n = noise(centered * 3.2 + vec2(t, -t * 0.7));',
  '  n += 0.5 * noise(centered * 7.0 - vec2(t * 1.2, t));',
  '  float ripple = sin(length(centered - pointer) * 14.0 - t * 4.0) * 0.035;',
  '  float flow = sin(centered.x * 3.0 + n * 4.0 + t) * 0.035 + ripple;',
  '  vec2 warped = centered + vec2(flow, sin(centered.y * 4.0 + t) * 0.025);',
  '  float distanceFromCenter = length(warped);',
  '  float sheen = smoothstep(0.95, 0.04, distanceFromCenter);',
  '  float highlight = pow(max(0.0, 1.0 - abs(warped.x + warped.y * 0.65 + n * 0.3)), 8.0);',
  '  float horizon = smoothstep(0.45, 0.0, abs(warped.y + n * 0.08));',
  '  vec3 charcoal = vec3(0.025, 0.027, 0.032);',
  '  vec3 silver = vec3(0.46, 0.49, 0.54);',
  '  vec3 chrome = vec3(0.88, 0.90, 0.93);',
  '  vec3 color = mix(charcoal, silver, sheen * 0.62);',
  '  color = mix(color, chrome, highlight * 0.28 + horizon * 0.08);',
  '  color += vec3(0.07, 0.09, 0.12) * (1.0 - smoothstep(0.0, 0.85, distanceFromCenter));',
  '  gl_FragColor = vec4(color, 1.0);',
  '}',
].join('\n');

function createShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function setupChromeCanvas(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true });
  if (!gl) return () => undefined;
  const vertex = createShader(gl, gl.VERTEX_SHADER, vertexShader);
  const fragment = createShader(gl, gl.FRAGMENT_SHADER, fragmentShader);
  if (!vertex || !fragment) return () => undefined;
  const program = gl.createProgram();
  if (!program) return () => undefined;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => undefined;
  const buffer = gl.createBuffer();
  const position = gl.getAttribLocation(program, 'a_position');
  const time = gl.getUniformLocation(program, 'u_time');
  const resolution = gl.getUniformLocation(program, 'u_resolution');
  const pointer = gl.getUniformLocation(program, 'u_pointer');
  if (!buffer || position < 0 || !time || !resolution || !pointer) return () => undefined;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  gl.useProgram(program);
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const pointerPosition = { x: 0.5, y: 0.5 };
  let animationFrame = 0;
  let start = performance.now();
  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.floor(canvas.clientWidth * ratio);
    const height = Math.floor(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
  };
  const onPointerMove = (event: PointerEvent) => {
    const bounds = canvas.getBoundingClientRect();
    pointerPosition.x = (event.clientX - bounds.left) / Math.max(bounds.width, 1);
    pointerPosition.y = 1 - (event.clientY - bounds.top) / Math.max(bounds.height, 1);
  };
  const render = (now: number) => {
    resize();
    gl.useProgram(program);
    gl.uniform1f(time, (now - start) / 1000);
    gl.uniform2f(resolution, canvas.width, canvas.height);
    gl.uniform2f(pointer, pointerPosition.x, pointerPosition.y);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    animationFrame = window.requestAnimationFrame(render);
  };
  canvas.addEventListener('pointermove', onPointerMove);
  window.addEventListener('resize', resize);
  resize();
  animationFrame = window.requestAnimationFrame(render);
  return () => {
    window.cancelAnimationFrame(animationFrame);
    canvas.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', resize);
    start = performance.now();
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
  };
}

export function LiquidChromeHero({ endpoint }: LiquidChromeHeroProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const cleanup = setupChromeCanvas(canvas);
    if (!canvas.getContext('webgl')) setWebglReady(false);
    return cleanup;
  }, []);

  const copyEndpoint = async () => {
    try {
      await navigator.clipboard.writeText(endpoint);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className={'liquid-hero ' + (webglReady ? '' : 'liquid-hero-fallback')}>
      <canvas ref={canvasRef} className="liquid-hero-canvas" aria-hidden="true" />
      <div className="liquid-hero-vignette" />
      <header className="liquid-hero-header">
        <a className="liquid-brand" href="/" aria-label="AEONX home">
          <img src="/logo.png" alt="AEONX rabbit logo" />
          <span>AEONX</span>
        </a>
        <motion.a whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className="liquid-admin-link" href="/admin">
          Admin <ArrowUpRight size={15} />
        </motion.a>
      </header>
      <div className="liquid-hero-content">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="liquid-hero-kicker">SCRIPT DISTRIBUTION / 001</motion.div>
        <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.85, delay: 0.1 }}>
          Ship once.<br /><span>Run anywhere.</span>
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }}>
          A precise, private home for the loader that keeps every execution pointed at the latest version.
        </motion.p>
        <motion.button whileHover={{ y: -3, scale: 1.02 }} whileTap={{ scale: 0.97 }} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3 }} className="liquid-copy-button" type="button" onClick={copyEndpoint}>
          {copied ? <Check size={17} /> : <Copy size={17} />}{copied ? 'Copied!' : 'Copy Endpoint'}
        </motion.button>
      </div>
      <div className="liquid-hero-meta"><span><i /> LOADER ONLINE</span><span>HTTPS / STABLE</span></div>
    </section>
  );
}
