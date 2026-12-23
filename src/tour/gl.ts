import type { Box, Lens, Opening, Vec3 } from "./types.ts";

/**
 * Penggambar adegan tur. Tidak ada video dan tidak ada model 3D: tiap ruang adalah satu foto
 * yang dipasang ke ruang kotak (dinding belakang, lantai, plafon, dua dinding samping), lalu
 * tiap piksel layar menembakkan satu sinar dari kamera dan mengambil warna foto di titik yang
 * terkena. Pintu adalah lubang di dinding belakang: sinar yang lolos lewat lubang itu meneruskan
 * perjalanan ke ruang berikutnya, kecuali terhalang daun pintu atau kusen.
 */

const VERT = `
ATTR vec2 aPos;
VARY vec2 vS;
void main() {
  vS = aPos;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
VARY vec2 vS;

uniform vec4 uLens;
uniform sampler2D uTexA;
uniform vec4 uBoxA;
uniform vec4 uMapA;
uniform vec3 uCamA;
uniform sampler2D uTexB;
uniform vec4 uBoxB;
uniform vec4 uMapB;
uniform vec3 uCamB;
uniform vec2 uPortal;
uniform vec4 uDoor;
uniform vec4 uLeaf;
uniform vec4 uLight;
uniform vec3 uGrade;
uniform float uPixel;
uniform float uTall;

/** Lebar pita tepi foto yang dipakai menyambung lantai dan dinding, relatif terhadap jarak tepinya. */
const float EDGE = 0.25;

vec2 mirror(vec2 uv) {
  return 1.0 - abs(mod(uv, 2.0) - 1.0);
}

// Warna foto untuk satu titik dunia. Di dinding belakang, bagian di luar tepi foto dicerminkan.
// Lantai, plafon, dan dinding samping sejajar arah pandang, jadi titik di luar foto digeser lurus
// ke dalam sampai kena tepi foto, lalu dipantulkan bolak-balik di pita tepi itu. Polanya menyambung
// dengan skala yang benar, tanpa mengulang isi ruangan. Hanya dipakai di layar tegak.
vec3 shade(sampler2D tex, vec4 map, vec3 P) {
  float depth = max(-P.z, 0.03);
  vec2 q = vec2(P.x, -P.y) / depth * map.zw;
  vec2 uv = map.xy + q;
  vec2 over = max(-uv, uv - 1.0);
  float outside = max(max(over.x, over.y), 0.0);
  if (uTall < 0.5) {
    vec3 c = TEX(tex, mirror(uv)).rgb;
    return c * (1.0 - 0.6 * smoothstep(0.0, 0.45, outside));
  }
  vec2 at = mirror(uv);
  float dim = 0.6 * smoothstep(0.0, 0.45, outside);
  if (outside > 0.0 && P.z >= -0.9999) {
    vec2 room = vec2(q.x > 0.0 ? 1.0 - map.x : map.x, q.y > 0.0 ? 1.0 - map.y : map.y);
    vec2 reach = abs(q);
    float fit = min(reach.x > 1e-6 ? room.x / reach.x : 1e9, reach.y > 1e-6 ? room.y / reach.y : 1e9);
    float far = 1.0 - fit;
    float fold = EDGE - abs(mod(far, 2.0 * EDGE) - EDGE);
    at = map.xy + q * fit * 0.996 / (1.0 + fold);
    dim = 0.45 * smoothstep(0.0, 0.85, far);
  }
  return TEX(tex, at).rgb * (1.0 - dim);
}

vec3 castBox(vec4 box, vec3 C, vec3 d) {
  float s = C.z + 1.0;
  if (d.x < 0.0) s = min(s, (box.x - C.x) / d.x);
  if (d.x > 0.0) s = min(s, (box.y - C.x) / d.x);
  if (d.y < 0.0) s = min(s, (box.z - C.y) / d.y);
  if (d.y > 0.0) s = min(s, (box.w - C.y) / d.y);
  return C + d * max(s, 0.0);
}

float cover(float value, float low, float high, float px) {
  return clamp((value - low) / px + 0.5, 0.0, 1.0) * clamp((high - value) / px + 0.5, 0.0, 1.0);
}

float grain(float v) {
#ifdef FWIDTH
  return max(fwidth(v), 1e-6);
#else
  return max(uPixel, 1e-6);
#endif
}

void main() {
  vec3 d = vec3(vS.x * uLens.x + uLens.z, vS.y * uLens.y + uLens.w, -1.0);
  vec3 C = uCamA;
  vec3 P = castBox(uBoxA, C, d);
  vec3 col = shade(uTexA, uMapA, P);

  if (uPortal.x > 0.5) {
    float toWall = max(C.z + 1.0, 1e-5);
    vec3 W = C + d * toWall;
    float px = grain(W.x);
    float hole = cover(W.x, uDoor.x, uDoor.y, px) * cover(W.y, uDoor.z, uDoor.w, px);
    float width = uDoor.y - uDoor.x;

    // Cahaya dari dalam jatuh ke dinding dan lantai di sekitar pintu yang terbuka.
    vec2 gap = max(vec2(uDoor.x - P.x, uDoor.z - P.y), vec2(P.x - uDoor.y, P.y - uDoor.w));
    float away = length(vec3(max(gap, 0.0), P.z + 1.0));
    float spill = uLight.a * exp(-away / (width * 0.9));
    col *= uGrade.y * (1.0 + spill * 0.85 * uLight.rgb);

    if (hole > 0.0) {
      // Ruang dalam dilihat mulai dari ambang pintu, supaya sinar tidak tersangkut di luar kotaknya.
      vec3 Q = castBox(uBoxB, uCamB + d * (toWall / uPortal.y), d);
      vec3 inside = shade(uTexB, uMapB, Q) * uGrade.x;
      float best = 1e9;

      // Kusen: tebal dinding di sekeliling lubang pintu.
      float T = uLeaf.w;
      vec3 jamb = vec3(0.0);
      float jambOn = 0.0;
      float sx = d.x < 0.0 ? (uDoor.x - C.x) / d.x : (d.x > 0.0 ? (uDoor.y - C.x) / d.x : 1e9);
      float sy = d.y > 0.0 ? (uDoor.w - C.y) / d.y : (d.y < 0.0 ? (uDoor.z - C.y) / d.y : 1e9);
      float sj = min(sx, sy);
      float zj = C.z - sj;
      if (sj > toWall && zj > -1.0 - T) {
        vec3 H = C + d * sj;
        vec3 ref = sx < sy
          ? vec3(d.x < 0.0 ? uDoor.x - width * 0.05 : uDoor.y + width * 0.05, H.y, -1.0)
          : vec3(H.x, d.y > 0.0 ? uDoor.w + width * 0.05 : uDoor.z - width * 0.03, -1.0);
        float deep = (-1.0 - zj) / T;
        float dim = sx < sy || d.y > 0.0 ? mix(0.5, 0.74, deep) : mix(0.82, 0.96, deep);
        jamb = shade(uTexA, uMapA, ref) * uGrade.y * dim * (1.0 + uLight.rgb * uLight.a * deep * 1.1);
        jambOn = clamp((zj + 1.0 + T) / grain(zj) + 0.5, 0.0, 1.0);
        best = sj;
      }
      vec3 through = mix(inside, jamb, jambOn);

      // Daun pintu berputar ke dalam pada engselnya.
      float ang = uLeaf.x;
      float cs = cos(ang);
      float sn = sin(ang);
      float wl = uLeaf.y > 1.5 ? width * 0.5 : width;
      for (int i = 0; i < 2; i++) {
        if (i == 1 && uLeaf.y < 1.5) break;
        float sg = uLeaf.y > 1.5 ? (i == 0 ? 1.0 : -1.0) : -uLeaf.z;
        float xh = sg > 0.0 ? uDoor.x : uDoor.y;
        float den = cs - sg * d.x * sn;
        if (den > 1e-4) {
          float a = sg * (W.x - xh) / den;
          float sl = toWall + a * sn;
          float y = C.y + d.y * sl;
          float on = cover(a, 0.0, wl, grain(a)) * cover(y, uDoor.z, uDoor.w, grain(y));
          if (on > 0.0 && sl < best + 1e-4) {
            vec3 leaf = shade(uTexA, uMapA, vec3(xh + sg * clamp(a, 0.0, wl), y, -1.0)) * uGrade.y;
            float turn = max(sn, 0.0);
            leaf *= mix(1.0, 0.58, turn);
            leaf *= 1.0 + uLight.rgb * uLight.a * turn * 0.9;
            through = mix(through, leaf, on);
          }
        }
      }
      col = mix(col, through, hole);
    }
  }

  float edge = dot(vS, vS);
  col *= 1.0 - edge * edge * 0.07;
  col = mix(vec3(dot(col, vec3(0.299, 0.587, 0.114))), col, 1.05);
  col *= uGrade.z;
  OUT = vec4(col, 1.0);
}`;

/** Sumber shader yang sama dipakai di WebGL 2 dan WebGL 1; yang berbeda hanya kata kuncinya. */
function source(kind: "vert" | "frag", modern: boolean, derivatives: boolean): string {
  const precision = "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n";
  if (kind === "vert") return modern ? `#version 300 es\n#define ATTR in\n#define VARY out\n${VERT}` : `#define ATTR attribute\n#define VARY varying\n${VERT}`;
  if (modern) return `#version 300 es\n${precision}#define VARY in\n#define TEX texture\n#define FWIDTH 1\nout vec4 outColor;\n#define OUT outColor\n${FRAG}`;
  const head = derivatives ? "#extension GL_OES_standard_derivatives : enable\n#define FWIDTH 1\n" : "";
  return `${head}${precision}#define VARY varying\n#define TEX texture2D\n#define OUT gl_FragColor\n${FRAG}`;
}

export type Layer = { texture: WebGLTexture; box: Box; cam: Vec3 };

export type Draw = {
  a: Layer;
  b: Layer | null;
  opening: Opening | null;
  /** Skala dari ruang luar ke ruang dalam. */
  scale: number;
  /** Sudut buka daun pintu dalam radian. */
  swing: number;
  lens: Lens;
  /** Warna dan kuat cahaya yang tumpah dari pintu. */
  light: readonly [number, number, number, number];
  /** Terang ruang dalam saat dilihat dari luar. */
  inside: number;
  /** Terang ruang luar; diturunkan saat kamera hampir melewati pintu. */
  outside: number;
  /** Terang keseluruhan, dipakai saat adegan muncul dan menghilang. */
  fade: number;
  /** Layar tegak (HP). */
  tall: boolean;
};

const UNIFORMS = ["uLens", "uTexA", "uBoxA", "uMapA", "uCamA", "uTexB", "uBoxB", "uMapB", "uCamB", "uPortal", "uDoor", "uLeaf", "uLight", "uGrade", "uPixel", "uTall"] as const;
type UniformName = (typeof UNIFORMS)[number];

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? "";
    gl.deleteShader(shader);
    throw new Error(`shader: ${log}`);
  }
  return shader;
}

export class Painter {
  readonly gl: WebGLRenderingContext;
  readonly maxSize: number;
  /** WebGL 2 bisa memakai mipmap untuk foto berukuran bebas, jadi ruang yang terlihat kecil di balik pintu tetap halus. */
  readonly modern: boolean;
  private sharp: { name: number; level: number } | null;
  private program: WebGLProgram;
  private at = {} as Record<UniformName, WebGLUniformLocation | null>;
  private buffer: WebGLBuffer | null;

  constructor(readonly canvas: HTMLCanvasElement) {
    const options: WebGLContextAttributes = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: false };
    const modern = canvas.getContext("webgl2", options) as WebGL2RenderingContext | null;
    const gl = (modern ?? canvas.getContext("webgl", options) ?? canvas.getContext("experimental-webgl", options)) as WebGLRenderingContext | null;
    if (!gl) throw new Error("webgl");
    this.gl = gl;
    this.modern = Boolean(modern);
    this.maxSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    const derivatives = this.modern || Boolean(gl.getExtension("OES_standard_derivatives"));
    const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
    this.sharp = sharp ? { name: sharp.TEXTURE_MAX_ANISOTROPY_EXT, level: Math.min(4, gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT) as number) } : null;
    const program = gl.createProgram();
    if (!program) throw new Error("program");
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, source("vert", this.modern, derivatives)));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, source("frag", this.modern, derivatives)));
    gl.bindAttribLocation(program, 0, "aPos");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(`link: ${gl.getProgramInfoLog(program) ?? ""}`);
    this.program = program;
    for (const name of UNIFORMS) this.at[name] = gl.getUniformLocation(program, name);
    this.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
  }

  resize(width: number, height: number): void {
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    this.gl.viewport(0, 0, width, height);
  }

  texture(image: TexImageSource): WebGLTexture {
    const gl = this.gl;
    const texture = gl.createTexture();
    if (!texture) throw new Error("texture");
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    if (this.modern) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, this.modern ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (this.sharp) gl.texParameterf(gl.TEXTURE_2D, this.sharp.name, this.sharp.level);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  release(texture: WebGLTexture): void {
    this.gl.deleteTexture(texture);
  }

  private layer(layer: Layer, unit: number, tex: UniformName, box: UniformName, map: UniformName, cam: UniformName): void {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, layer.texture);
    gl.uniform1i(this.at[tex], unit);
    gl.uniform4f(this.at[box], layer.box.xl, layer.box.xr, layer.box.yb, layer.box.yt);
    gl.uniform4f(this.at[map], layer.box.u0, layer.box.v0, layer.box.kx, layer.box.ky);
    gl.uniform3f(this.at[cam], layer.cam[0], layer.cam[1], layer.cam[2]);
  }

  draw(frame: Draw): void {
    const gl = this.gl;
    gl.useProgram(this.program);
    gl.uniform4f(this.at.uLens, frame.lens.tx, frame.lens.ty, frame.lens.ox, frame.lens.oy);
    this.layer(frame.a, 0, "uTexA", "uBoxA", "uMapA", "uCamA");
    this.layer(frame.b ?? frame.a, 1, "uTexB", "uBoxB", "uMapB", "uCamB");
    const door = frame.b ? frame.opening : null;
    gl.uniform2f(this.at.uPortal, door ? 1 : 0, Math.max(frame.scale, 1e-4));
    if (door) {
      gl.uniform4f(this.at.uDoor, door.x0, door.x1, door.y0, door.y1);
      gl.uniform4f(this.at.uLeaf, frame.swing, door.leaves, door.hinge, (door.x1 - door.x0) * (door.leaves === 2 ? 0.16 : 0.26));
    }
    gl.uniform4f(this.at.uLight, frame.light[0], frame.light[1], frame.light[2], frame.light[3]);
    gl.uniform3f(this.at.uGrade, frame.inside, door ? frame.outside : 1, frame.fade);
    gl.uniform1f(this.at.uTall, frame.tall ? 1 : 0);
    gl.uniform1f(this.at.uPixel, (2 * frame.lens.tx * Math.max(frame.a.cam[2] + 1, 0.001)) / Math.max(this.canvas.width, 1));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose(): void {
    const gl = this.gl;
    gl.deleteBuffer(this.buffer);
    gl.deleteProgram(this.program);
  }
}
