// True Hardware-Accelerated HTML5 WebGL Sprite Renderer (WebGL2 / WebGL1 with transparent alpha & color tinting)

import { WORLD_W, WORLD_H } from './data.js';

const VERT_SRC = `
attribute vec2 a_pos;
attribute vec2 a_uv;
uniform vec2 u_resolution;
uniform vec2 u_translation;
uniform vec2 u_scale;
uniform float u_rotation;
uniform vec2 u_pivot;
varying vec2 v_uv;

void main() {
  vec2 local = (a_pos - u_pivot) * u_scale;
  float c = cos(u_rotation);
  float s = sin(u_rotation);
  vec2 rotated = vec2(local.x * c - local.y * s, local.x * s + local.y * c);
  vec2 world = rotated + u_translation;
  vec2 clip = (world / u_resolution) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = a_uv;
}
`;

const FRAG_SRC = `
precision mediump float;
uniform sampler2D u_tex;
uniform vec4 u_tint;
varying vec2 v_uv;

void main() {
  vec4 c = texture2D(u_tex, v_uv);
  gl_FragColor = c * u_tint;
}
`;

export class WebGLSpriteRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: false })
           || canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    this.isWebGL = !!this.gl;
    this.textures = new Map();
    this.images = new Map();

    if (this.isWebGL) {
      this._initWebGL();
    } else {
      this.ctx2d = canvas.getContext('2d');
    }
  }

  _initWebGL() {
    const gl = this.gl;
    const vs = this._compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = this._compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    this.program = gl.createProgram();
    gl.attachShader(this.program, vs);
    gl.attachShader(this.program, fs);
    gl.linkProgram(this.program);
    gl.useProgram(this.program);

    // Unit quad (0..1)
    const verts = new Float32Array([
      0, 0, 0, 0,
      1, 0, 1, 0,
      0, 1, 0, 1,
      0, 1, 0, 1,
      1, 0, 1, 0,
      1, 1, 1, 1
    ]);

    this.vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(this.program, 'a_pos');
    const aUv = gl.getAttribLocation(this.program, 'a_uv');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 16, 8);

    this.uRes = gl.getUniformLocation(this.program, 'u_resolution');
    this.uTrans = gl.getUniformLocation(this.program, 'u_translation');
    this.uScale = gl.getUniformLocation(this.program, 'u_scale');
    this.uRot = gl.getUniformLocation(this.program, 'u_rotation');
    this.uPivot = gl.getUniformLocation(this.program, 'u_pivot');
    this.uTint = gl.getUniformLocation(this.program, 'u_tint');
    this.uTex = gl.getUniformLocation(this.program, 'u_tex');

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }

  _compile(type, src) {
    const gl = this.gl;
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('WebGL shader compile error:', gl.getShaderInfoLog(sh));
    }
    return sh;
  }

  async loadTexture(key, url, timeoutMs = 4500) {
    return new Promise((resolve) => {
      let settled = false;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';

      const finish = (ok) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(ok);
      };

      const timer = setTimeout(() => {
        img.onload = null;
        img.onerror = null;
        console.warn('Timeout sprite:', url);
        finish(false);
      }, timeoutMs);

      img.onload = () => {
        if (settled) return;
        this.images.set(key, img);
        if (this.isWebGL) {
          const gl = this.gl;
          const tex = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          this.textures.set(key, { tex, w: img.width, h: img.height });
        } else {
          this.textures.set(key, { img, w: img.width, h: img.height });
        }
        finish(true);
      };
      img.onerror = () => {
        console.warn('Missing sprite:', url);
        finish(false);
      };
      img.src = url;
    });
  }

  getSize(key) {
    const t = this.textures.get(key);
    return t ? { w: t.w, h: t.h } : { w: 64, h: 64 };
  }

  beginFrame() {
    if (this.isWebGL) {
      const gl = this.gl;
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(this.program);
      gl.uniform2f(this.uRes, WORLD_W, WORLD_H);
      gl.uniform1i(this.uTex, 0);
      gl.activeTexture(gl.TEXTURE0);
    } else {
      this.ctx2d.clearRect(0, 0, WORLD_W, WORLD_H);
    }
  }

  drawSprite(key, x, y, w, h, rotation = 0, flipX = false, pivotX = 0.5, pivotY = 0.5, tint = [1, 1, 1, 1]) {
    const entry = this.textures.get(key);
    if (!entry) return;

    if (this.isWebGL) {
      const gl = this.gl;
      gl.bindTexture(gl.TEXTURE_2D, entry.tex);
      gl.uniform2f(this.uTrans, x, y);
      gl.uniform2f(this.uScale, flipX ? -w : w, h);
      gl.uniform1f(this.uRot, rotation);
      gl.uniform2f(this.uPivot, pivotX, pivotY);
      gl.uniform4f(this.uTint, tint[0], tint[1], tint[2], tint[3]);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    } else {
      const ctx = this.ctx2d;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.scale(flipX ? -1 : 1, 1);
      ctx.globalAlpha = tint[3];
      ctx.drawImage(entry.img, -pivotX * w, -pivotY * h, w, h);
      ctx.restore();
    }
  }
}

export async function loadAllGameSprites(renderer, onProgress = null, options = {}) {
  const { concurrency = 8, timeoutMs = 4500 } = options;
  const manifest = {
    // Environment
    tile_grass: 'assets/Sprites/Environment/tile_grass.png',
    tile_road: 'assets/Sprites/Environment/tile_road.png',
    build_slot: 'assets/Sprites/Environment/build_slot.png',
    castle_base: 'assets/Sprites/Environment/castle_base.png',
    // Towers
    tower_archer: 'assets/Sprites/Towers/tower_archer.png',
    tower_cannon: 'assets/Sprites/Towers/tower_cannon.png',
    tower_ice: 'assets/Sprites/Towers/tower_ice.png',
    tower_poison: 'assets/Sprites/Towers/tower_poison.png',
    // Healer static
    healer_01: 'assets/Sprites/Enemies/enemy_healer.png'
  };

  // Defenders (4 frames each)
  for (const d of ['archer', 'cannonner', 'icemage', 'alchemist']) {
    for (let i = 1; i <= 4; i++) {
      const n = String(i).padStart(2, '0');
      manifest[`${d}_${n}`] = `assets/Sprites/Defenders/${d}/${d}_${n}.png`;
    }
  }

  // Enemy Animations (goblin: 5, imp: 5, knight: 4, boss: 4)
  const enemyCounts = { goblin: 5, imp: 5, knight: 4, boss: 4 };
  for (const [e, cnt] of Object.entries(enemyCounts)) {
    for (let i = 1; i <= cnt; i++) {
      const n = String(i).padStart(2, '0');
      manifest[`${e}_${n}`] = `assets/Sprites/EnemyAnims/${e}/${e}_${n}.png`;
    }
  }

  // VFX (8 sets x 4 frames)
  const vfxSets = [
    'archer_projectile', 'archer_impact',
    'cannon_projectile', 'cannon_explosion',
    'ice_projectile', 'ice_impact',
    'poison_projectile', 'poison_splash'
  ];
  for (const v of vfxSets) {
    for (let i = 1; i <= 4; i++) {
      const n = String(i).padStart(2, '0');
      manifest[`${v}_${n}`] = `assets/Sprites/VFX/${v}/${v}_${n}.png`;
    }
  }

  const entries = Object.entries(manifest);
  const total = entries.length;
  const startedAt = performance.now();
  let cursor = 0;
  let loaded = 0;
  let okCount = 0;
  let failedCount = 0;

  if (onProgress) {
    onProgress({ loaded: 0, ok: 0, failed: 0, total, percent: 0, key: '' });
  }

  const workerCount = Math.max(1, Math.min(concurrency, total));
  const workers = Array.from({ length: workerCount }, async () => {
    while (cursor < total) {
      const idx = cursor++;
      const [key, url] = entries[idx];
      const ok = await renderer.loadTexture(key, url, timeoutMs);
      loaded++;
      if (ok) okCount++;
      else failedCount++;
      if (onProgress) {
        onProgress({
          loaded,
          ok: okCount,
          failed: failedCount,
          total,
          percent: Math.round((loaded / total) * 100),
          key
        });
      }
    }
  });

  await Promise.all(workers);
  return {
    total,
    ok: okCount,
    failed: failedCount,
    elapsedMs: Math.round(performance.now() - startedAt)
  };
}
