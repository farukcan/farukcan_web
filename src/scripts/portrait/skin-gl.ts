import { MAX_BONES, type MeshData } from "./mesh";

/** GL program for linear blend skinning: each vertex blends up to MAX_BONES bone matrices. */
const VS = `attribute vec2 pos; attribute vec4 w;
uniform mat3 bone[${MAX_BONES}]; uniform vec2 view, origin, size; varying vec2 uv;
void main() {
  vec2 p = ((w.x * bone[0] + w.y * bone[1] + w.z * bone[2] + w.w * bone[3]) * vec3(pos, 1.0)).xy;
  uv = (pos - origin) / size;
  gl_Position = vec4(p.x / view.x * 2.0 - 1.0, 1.0 - p.y / view.y * 2.0, 0.0, 1.0);
}`;
// mediump uv drifts by a fraction of a texel on fp16 GPUs (phones), which blurs the rest pose
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D tex; varying vec2 uv;
void main() { gl_FragColor = texture2D(tex, uv); }`;

export interface Locations {
  pos: number;
  w: number;
  bone: WebGLUniformLocation;
  origin: WebGLUniformLocation;
  size: WebGLUniformLocation;
}

export interface GpuPiece {
  vbo: WebGLBuffer;
  ibo: WebGLBuffer;
  tex: WebGLTexture;
}

function uniform(gl: WebGLRenderingContext, p: WebGLProgram, name: string): WebGLUniformLocation {
  const u: WebGLUniformLocation | null = gl.getUniformLocation(p, name);
  if (!u) throw new Error(`portrait skin: uniform "${name}" not found`);
  return u;
}

/** Compile and link the program, set the fixed GL state; returns attribute/uniform locations. */
export function setupProgram(gl: WebGLRenderingContext, width: number, height: number): Locations {
  const p: WebGLProgram = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) {
    const s: WebGLShader | null = gl.createShader(type);
    if (!s) throw new Error(`portrait skin: createShader(${type}) failed`);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      throw new Error(`portrait skin: shader compile failed: ${gl.getShaderInfoLog(s)}`);
    }
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error(`portrait skin: program link failed: ${gl.getProgramInfoLog(p)}`);
  }
  gl.useProgram(p);
  gl.uniform2f(uniform(gl, p, "view"), width, height);
  gl.uniform1i(uniform(gl, p, "tex"), 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); // premultiplied texture
  gl.enable(gl.SCISSOR_TEST);
  gl.viewport(0, 0, width, height);
  gl.clearColor(0, 0, 0, 0);
  return {
    pos: gl.getAttribLocation(p, "pos"),
    w: gl.getAttribLocation(p, "w"),
    bone: uniform(gl, p, "bone[0]"),
    origin: uniform(gl, p, "origin"),
    size: uniform(gl, p, "size"),
  };
}

/** GPU buffers and texture of one piece. */
export function uploadPiece(gl: WebGLRenderingContext, mesh: MeshData, image: HTMLCanvasElement): GpuPiece {
  const vbo: WebGLBuffer = gl.createBuffer();
  const ibo: WebGLBuffer = gl.createBuffer();
  const tex: WebGLTexture = gl.createTexture();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.verts, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.tris, gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return { vbo, ibo, tex };
}
