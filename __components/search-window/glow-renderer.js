const COVER_ASPECT = 16 / 9;
export const GLOW_RIPPLE_SECONDS = 2.4;
export const GLOW_RIPPLE_COUNT = 4;

const clamp = (value, maximum) => Math.min(Math.max(value, 0), Math.max(0, maximum));

export function getGlowCrop({ focus, panelAspectRatio, zoom = 1 }) {
  const isWider = panelAspectRatio >= COVER_ASPECT;
  const width = (isWider ? 1 : panelAspectRatio / COVER_ASPECT) / zoom;
  const height = (isWider ? COVER_ASPECT / panelAspectRatio : 1) / zoom;
  return {
    x: clamp(focus.x - width / 2, 1 - width),
    y: clamp(focus.y - height / 2, 1 - height),
    width,
    height,
  };
}

const VERTEX_SHADER = `
attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  v_uv = vec2(a_position.x * 0.5 + 0.5, 0.5 - a_position.y * 0.5);
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

uniform sampler2D u_cover;
uniform vec4 u_crop;
uniform vec4 u_lens;
uniform vec2 u_resolution;
uniform vec4 u_ripples[4];
uniform vec4 u_shade;
uniform sampler2D u_text;
uniform float u_hasText;
uniform vec4 u_tileArea;
uniform vec4 u_tiles;
uniform float u_time;
uniform vec3 u_gapColor;
uniform vec3 u_shadeColor;
uniform float u_lift;
varying vec2 v_uv;

const float STAR_CURVE = 0.6;
const float LENS_STRENGTH = 0.42;

float hash(vec2 point) {
  point = fract(point * vec2(123.34, 456.21));
  point += dot(point, point + 45.32);
  return fract(point.x * point.y);
}

float noise(vec2 point) {
  vec2 cell = floor(point);
  vec2 local = fract(point);
  vec2 blend = local * local * (3.0 - 2.0 * local);

  return mix(
    mix(hash(cell), hash(cell + vec2(1.0, 0.0)), blend.x),
    mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), blend.x),
    blend.y
  );
}

float fbm(vec2 point) {
  float value = 0.0;
  float amplitude = 0.5;

  for (int octave = 0; octave < 4; octave++) {
    value += amplitude * noise(point);
    point *= 2.03;
    amplitude *= 0.5;
  }

  return value;
}

vec3 sampleCover(vec2 at) {
  vec3 color = texture2D(u_cover, u_crop.xy + at * u_crop.zw).rgb;
  float brightest = max(max(color.r, color.g), color.b);
  return mix(color, mix(vec3(1.0), color, smoothstep(0.06, 0.42, brightest)), u_lift);
}

float getShade(vec2 at) {
  float along = dot(at, u_shade.xy);
  return 1.0 - u_shade.z * (1.0 - smoothstep(u_shade.w * 0.35, u_shade.w, along));
}

float tileEdge(vec2 at) {
  vec2 pitch = u_tiles.xy;
  vec2 inArea = at - u_tileArea.xy;
  vec2 cell = floor(inArea / pitch);
  vec2 local = inArea - cell * pitch;
  vec2 fromCrossing = min(local, pitch - local);
  float lineEdge = min(fromCrossing.x, fromCrossing.y) - u_tiles.z * 0.5;
  float tip = max(u_tiles.w * 0.5, 0.001);
  float star = pow(fromCrossing.x / tip, STAR_CURVE) + pow(fromCrossing.y / tip, STAR_CURVE);
  float starEdge = (pow(star, 1.0 / STAR_CURVE) - 1.0) * tip * 0.45;
  float isInArea = step(0.0, cell.x) * step(0.0, cell.y)
    * step(cell.x, u_tileArea.z - 1.0) * step(cell.y, u_tileArea.w - 1.0);
  return mix(-1000.0, min(lineEdge, starEdge), isInArea);
}

vec3 getGlowAt(vec2 at, vec2 offset, float light) {
  return mix(u_shadeColor, sampleCover(at + offset) * light, getShade(at));
}

void main() {
  float aspect = u_resolution.x / u_resolution.y;
  vec2 fromPointer = v_uv * u_resolution - u_lens.xy;
  float lens = u_lens.z * LENS_STRENGTH
    * exp(-dot(fromPointer, fromPointer) / (u_lens.w * u_lens.w));
  vec2 uv = (u_lens.xy + fromPointer * (1.0 - lens)) / u_resolution;
  vec2 point = vec2(uv.x * aspect, uv.y);
  float time = u_time;

  vec2 fold = vec2(
    fbm(point * 1.3 + vec2(0.0, time * 0.05)),
    fbm(point * 1.3 + vec2(3.1, -time * 0.04))
  );
  vec2 flow = vec2(
    fbm(point * 1.7 + 3.5 * fold + vec2(1.7, time * 0.07)),
    fbm(point * 1.7 + 3.5 * fold + vec2(8.3, -time * 0.06))
  ) - 0.5;

  vec2 shimmer = vec2(
    noise(vec2(point.x * 6.0, point.y * 10.0 + time * 2.6)),
    noise(vec2(point.x * 6.0 + 19.1, point.y * 10.0 + time * 3.1))
  ) - 0.5;
  vec2 flutter = vec2(
    noise(vec2(point.x * 14.0, point.y * 22.0 + time * 6.0)),
    noise(vec2(point.x * 14.0 + 7.7, point.y * 22.0 + time * 6.8))
  ) - 0.5;

  vec2 ripple = vec2(0.0);
  float crest = 0.0;

  for (int index = 0; index < 4; index++) {
    vec4 source = u_ripples[index];
    float age = time - source.z;

    if (source.w > 0.0 && age >= 0.0 && age < ${GLOW_RIPPLE_SECONDS.toFixed(1)}) {
      vec2 delta = vec2((uv.x - source.x) * aspect, uv.y - source.y);
      float behind = length(delta) - age * 0.55;
      float wave = sin(behind * 22.0) * exp(-behind * behind * 18.0) * exp(-age * 1.5) * source.w;

      ripple += normalize(delta + 0.0001) * wave;
      crest += wave;
    }
  }

  vec2 offset = flow * vec2(0.12, 0.09) + shimmer * 0.022 + flutter * 0.006
    + vec2(ripple.x / aspect, ripple.y) * 0.1;

  float flicker = 0.97
    + 0.035 * noise(vec2(time * 7.3, 1.0))
    + 0.025 * noise(vec2(time * 2.1, 5.0))
    - 0.03;
  float light = (1.0 + crest * 0.2) * (flicker + 0.03);
  vec3 glow = sampleCover(uv + offset) * light;
  float grain = (hash(gl_FragCoord.xy + floor(time * 24.0) * 17.0) - 0.5) * 0.07;
  float along = dot(v_uv, u_shade.xy);
  float shade = 1.0 - u_shade.z * (1.0 - smoothstep(u_shade.w * 0.35, u_shade.w, along));
  vec3 color = mix(u_shadeColor, glow + grain, shade);

  if (u_tileArea.z > 0.0) {
    vec2 at = uv * u_resolution;
    float coverage = clamp(0.5 + tileEdge(at) / (1.0 - lens), 0.0, 1.0);
    color = mix(u_gapColor, getGlowAt(uv, offset, light) + grain * shade, coverage);
  }

  if (u_hasText > 0.0) {
    vec4 text = texture2D(u_text, uv + vec2(ripple.x / aspect, ripple.y) * 0.04 + shimmer * 0.003);
    color = mix(color, text.rgb, text.a);
  }

  gl_FragColor = vec4(color, 1.0);
}
`;

const TONES = {
  dark: { gap: [0.0784, 0.0902, 0.1216], lift: 0, shade: [0, 0, 0] },
  light: { gap: [1, 1, 1], lift: 1, shade: [1, 1, 1] },
};

function compileShader(gl, source, type) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

function waitForLink(gl, program) {
  const ext = gl.getExtension("KHR_parallel_shader_compile");
  if (!ext) return Promise.resolve();
  return new Promise((resolve) => {
    const check = () => {
      if (gl.getProgramParameter(program, ext.COMPLETION_STATUS_KHR)) {
        resolve();
      } else {
        requestAnimationFrame(check);
      }
    };
    check();
  });
}

export async function createGlowRenderer({ canvas, cover }) {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
    stencil: false,
  });
  if (!gl) return null;

  const vs = compileShader(gl, VERTEX_SHADER, gl.VERTEX_SHADER);
  const fs = compileShader(gl, FRAGMENT_SHADER, gl.FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  await waitForLink(gl, program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const posLoc = gl.getAttribLocation(program, "a_position");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const coverTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, coverTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, cover);

  const textTex = gl.createTexture();
  let hasText = false;
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, textTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  gl.activeTexture(gl.TEXTURE0);

  const uniforms = {
    cover: gl.getUniformLocation(program, "u_cover"),
    crop: gl.getUniformLocation(program, "u_crop"),
    gapColor: gl.getUniformLocation(program, "u_gapColor"),
    hasText: gl.getUniformLocation(program, "u_hasText"),
    lens: gl.getUniformLocation(program, "u_lens"),
    lift: gl.getUniformLocation(program, "u_lift"),
    resolution: gl.getUniformLocation(program, "u_resolution"),
    ripples: gl.getUniformLocation(program, "u_ripples"),
    shade: gl.getUniformLocation(program, "u_shade"),
    shadeColor: gl.getUniformLocation(program, "u_shadeColor"),
    text: gl.getUniformLocation(program, "u_text"),
    tileArea: gl.getUniformLocation(program, "u_tileArea"),
    tiles: gl.getUniformLocation(program, "u_tiles"),
    time: gl.getUniformLocation(program, "u_time"),
  };

  const rippleArray = new Float32Array(16);
  gl.uniform1i(uniforms.cover, 0);
  gl.uniform1i(uniforms.text, 1);

  return {
    dispose() {
      gl.deleteTexture(coverTex);
      gl.deleteTexture(textTex);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
    render({ crop, lens, ripples, shade, tiles, time, tone = "dark" }) {
      rippleArray.fill(0);
      for (const [idx, r] of ripples.slice(0, 4).entries()) {
        rippleArray.set([r.x, r.y, r.start, r.strength], idx * 4);
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform4f(uniforms.crop, crop.x, crop.y, crop.width, crop.height);
      gl.uniform1f(uniforms.hasText, hasText ? 1 : 0);
      gl.uniform4f(uniforms.lens, lens.x, lens.y, lens.strength, Math.max(lens.radius, 1));
      gl.uniform4fv(uniforms.ripples, rippleArray);
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
      gl.uniform4f(
        uniforms.shade,
        shade?.direction === "across" ? 1 : 0,
        shade?.direction === "down" ? 1 : 0,
        shade?.darkness ?? 0,
        shade?.reach ?? 1
      );
      gl.uniform4f(
        uniforms.tileArea,
        tiles?.x ?? 0,
        tiles?.y ?? 0,
        tiles?.columns ?? 0,
        tiles?.rows ?? 0
      );
      gl.uniform4f(
        uniforms.tiles,
        tiles?.pitchX ?? 0,
        tiles?.pitchY ?? 0,
        tiles?.lineWidth ?? 0,
        tiles?.starSize ?? 0
      );
      gl.uniform1f(uniforms.time, time);

      const palette = TONES[tone] || TONES.dark;
      gl.uniform3f(uniforms.gapColor, ...palette.gap);
      gl.uniform3f(uniforms.shadeColor, ...palette.shade);
      gl.uniform1f(uniforms.lift, palette.lift);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },
    setText({ source }) {
      hasText = source !== null;
      if (source) {
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, textTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        gl.activeTexture(gl.TEXTURE0);
      }
    },
  };
}
