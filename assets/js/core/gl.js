// Socle WebGL2 minimal : programmes, géométries, textures, cibles de rendu et matrices.
export class Program {
  constructor(gl, vs, fs) {
    this.gl = gl;
    const p = (this.p = gl.createProgram());
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, `#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n${src}`);
      gl.compileShader(s);
      gl.attachShader(p, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    this.u = {};
    let unit = 0;
    const F = { [gl.FLOAT]: '1fv', [gl.FLOAT_VEC2]: '2fv', [gl.FLOAT_VEC3]: '3fv', [gl.FLOAT_VEC4]: '4fv' };
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
      const { name, type } = gl.getActiveUniform(p, i);
      const at = gl.getUniformLocation(p, name);
      this.u[name.replace('[0]', '')] = F[type]
        ? (v) => gl[`uniform${F[type]}`](at, v.length === undefined ? [v] : v)
        : type === gl.FLOAT_MAT4
          ? (v) => gl.uniformMatrix4fv(at, false, v)
          : ((slot) => (v) => {
              gl.activeTexture(gl.TEXTURE0 + slot);
              gl.bindTexture(gl.TEXTURE_2D, v);
              gl.uniform1i(at, slot);
            })(unit++);
    }
  }
  /** Active le programme et transmet les valeurs ; les noms inconnus sont ignorés. */
  use(...sets) {
    this.gl.useProgram(this.p);
    for (const set of sets) for (const k in set) this.u[k]?.(set[k]);
    return this;
  }
}

/** Géométrie : attributs { emplacement: [données, taille, type, normalisé, pas, décalage] } et indices. */
export function geometry(gl, attributes, index) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const seen = new Map();
  for (const [at, [data, size, type = gl.FLOAT, norm = false, stride = 0, offset = 0]] of Object.entries(attributes)) {
    if (!seen.has(data)) {
      seen.set(data, gl.createBuffer());
      gl.bindBuffer(gl.ARRAY_BUFFER, seen.get(data));
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    } else gl.bindBuffer(gl.ARRAY_BUFFER, seen.get(data));
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, type, norm, stride, offset);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  const type = index instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
  return () => {
    gl.bindVertexArray(vao);
    gl.drawElements(gl.TRIANGLES, index.length, type, 0);
  };
}

export function texture(gl, { wrap = gl.CLAMP_TO_EDGE, min = gl.LINEAR_MIPMAP_LINEAR, mag = gl.LINEAR } = {}) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
  return t;
}
/** Envoie une image ou un canevas dans une texture, avec ses réductions. */
export function upload(gl, t, image, sharp = 4) {
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  const x = gl.getExtension('EXT_texture_filter_anisotropic');
  if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(sharp, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
}
/** Cible de rendu en demi-flottants : deux nombres par point, assez pour des ombres très douces. `levels` : réductions où l’on dessine aussi. */
export function target(gl, size, { depth = false, levels = 1 } = {}) {
  const map = texture(gl);
  gl.texStorage2D(gl.TEXTURE_2D, Math.log2(size) + 1, gl.RG16F, size, size);
  const fb = Array.from({ length: levels }, (_, level) => {
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, level);
    return f;
  });
  if (depth) {
    const rb = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, size, size);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
  }
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { map, fb, size, ok };
}

/* ---- Matrices 4 × 4, colonne par colonne ---- */
export const mul = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
};
export const perspective = (fov, aspect, near, far) => {
  const f = 1 / Math.tan(fov / 2);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]);
};
/** Position, rotation (x puis y puis z) et échelle. */
export const place = ([x, y, z] = [0, 0, 0], [a, b, c] = [0, 0, 0], s = 1) => {
  const [sx, cx, sy, cy, sz, cz] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b), Math.sin(c), Math.cos(c)];
  const [i, j, k] = s.length ? s : [s, s, s];
  return new Float32Array([
    cy * cz * i, (sx * sy * cz + cx * sz) * i, (sx * sz - cx * sy * cz) * i, 0,
    -cy * sz * j, (cx * cz - sx * sy * sz) * j, (sx * cz + cx * sy * sz) * j, 0,
    sy * k, -sx * cy * k, cx * cy * k, 0,
    x, y, z, 1,
  ]);
};
const unit = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((x) => x / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Regard du soleil : base orthonormée, et matrice qui ramène la zone éclairée entre −1 et 1. */
export function sunView(dir, center, radius) {
  const n = unit(dir);
  const u = unit(cross([0, 1, 0], n));
  const v = cross(n, u);
  const d = (a) => -(a[0] * center[0] + a[1] * center[1] + a[2] * center[2]) / radius;
  const k = 1 / radius;
  // la profondeur grandit en s’éloignant du soleil
  const m = new Float32Array([u[0] * k, v[0] * k, (-n[0] * k) / 1.6, 0, u[1] * k, v[1] * k, (-n[1] * k) / 1.6, 0, u[2] * k, v[2] * k, (-n[2] * k) / 1.6, 0, d(u), d(v), -d(n) / 1.6, 1]);
  return { m, n, u, v };
}
