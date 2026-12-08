import { bishopLetters, wordmarkSpace } from "./bishop-lettering"

export const revealDuration = 2050

export interface InkFrame {
  pull: number
  time: number
  drain?: number
}

const pixelsPerUnit = 3
const distanceRange = 12
const tileWidth = 124 * pixelsPerUnit
const tileHeight = 148 * pixelsPerUnit
const atlasWidth = tileWidth * 3
const atlasHeight = tileHeight * 2
const glyphOrigin = 14

let atlas: Uint8Array | undefined

function distances(mask: Uint8ClampedArray, target: boolean) {
  const field = new Float32Array(tileWidth * tileHeight)
  for (let i = 0; i < field.length; i++) {
    field[i] = (mask[i * 4 + 3] >= 128) === target ? 0 : 10000
  }

  const diagonal = Math.SQRT2
  for (let y = 1; y < tileHeight - 1; y++) {
    for (let x = 1; x < tileWidth - 1; x++) {
      const i = y * tileWidth + x
      field[i] = Math.min(field[i], field[i - 1] + 1, field[i - tileWidth] + 1,
        field[i - tileWidth - 1] + diagonal, field[i - tileWidth + 1] + diagonal)
    }
  }
  for (let y = tileHeight - 2; y > 0; y--) {
    for (let x = tileWidth - 2; x > 0; x--) {
      const i = y * tileWidth + x
      field[i] = Math.min(field[i], field[i + 1] + 1, field[i + tileWidth] + 1,
        field[i + tileWidth - 1] + diagonal, field[i + tileWidth + 1] + diagonal)
    }
  }
  return field
}

function makeAtlas() {
  if (atlas) return atlas
  const tile = document.createElement("canvas")
  tile.width = tileWidth
  tile.height = tileHeight
  const context = tile.getContext("2d", { willReadFrequently: true })
  if (!context) return

  const pixels = new Uint8Array(atlasWidth * atlasHeight)
  bishopLetters.forEach((letter, index) => {
    context.resetTransform()
    context.clearRect(0, 0, tileWidth, tileHeight)
    context.scale(pixelsPerUnit, pixelsPerUnit)
    context.translate(glyphOrigin, glyphOrigin)
    context.fill(new Path2D(letter.path), "evenodd")
    const mask = context.getImageData(0, 0, tileWidth, tileHeight).data
    const outside = distances(mask, true)
    const inside = distances(mask, false)
    const tileX = (index % 3) * tileWidth
    const tileY = Math.floor(index / 3) * tileHeight

    for (let y = 0; y < tileHeight; y++) {
      for (let x = 0; x < tileWidth; x++) {
        const i = y * tileWidth + x
        const difference = outside[i] - inside[i]
        const distance = (difference - Math.sign(difference) * 0.5) / pixelsPerUnit
        const value = Math.max(0, Math.min(1, 0.5 + distance / (2 * distanceRange)))
        pixels[(tileY + y) * atlasWidth + tileX + x] = Math.round(value * 255)
      }
    }
  })
  atlas = pixels
  return atlas
}

const vertexShader = `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`

function fragmentShader(derivatives: boolean) {
  const letters = bishopLetters.map((letter, index) => `
  ink = min(ink, letterInk(p, ${letter.x.toFixed(1)}, vec2(${(index % 3).toFixed(1)},
    ${Math.floor(index / 3).toFixed(1)}), ${(index * 0.031).toFixed(3)}, ${index.toFixed(1)}, floorY));
`).join("")

  return `${derivatives ? "#extension GL_OES_standard_derivatives : enable\n" : ""}
precision highp float;
uniform sampler2D uLetters;
uniform sampler2D uSeal;
uniform vec2 uResolution;
uniform float uScale;
uniform float uSealRadius;
uniform float uPull;
uniform float uTime;
uniform float uDrain;

float blend(float a, float b, float width) {
  float h = max(width - abs(a - b), 0.0) / width;
  return min(a, b) - h * h * width * 0.25;
}

float ellipse(vec2 p, vec2 radii) {
  vec2 scaled = p / radii;
  float k0 = length(scaled);
  if (k0 < 0.0001) return -min(radii.x, radii.y);
  float k1 = length(scaled / radii);
  return k0 * (k0 - 1.0) / max(k1, 0.0001);
}

float glyph(vec2 p, vec2 tile) {
  vec2 pixel = (p + ${glyphOrigin.toFixed(1)}) * ${pixelsPerUnit.toFixed(1)};
  vec2 tileSize = vec2(${tileWidth.toFixed(1)}, ${tileHeight.toFixed(1)});
  vec2 overflow = max(-pixel, pixel - tileSize);
  if (max(overflow.x, overflow.y) > 0.0) return ${distanceRange.toFixed(1)} + length(max(overflow, 0.0));
  vec2 uv = (tile * tileSize + clamp(pixel, vec2(0.5), tileSize - 0.5)) /
    vec2(${atlasWidth.toFixed(1)}, ${atlasHeight.toFixed(1)});
  return (texture2D(uLetters, uv).r - 0.5) * ${(distanceRange * 2).toFixed(1)};
}

float letterInk(vec2 p, float x, vec2 tile, float delay, float index, float floorY) {
  float travel = uTime < 0.0 ? 0.0 : clamp((uTime - delay) / 0.59, 0.0, 1.0);
  float descent = pow(travel, 1.8);
  float weight = 0.86 + 0.14 * sin(index * 1.43 + 0.55);
  float stretch = 1.0 + uPull * 0.11 * weight * (1.0 - descent) + 0.19 * sin(travel * 3.14159);
  float shift = mix(uPull * 39.0 * weight, floorY + 85.0, descent);
  vec2 samplePoint = vec2(p.x - x, (p.y - shift) / stretch + ${wordmarkSpace.baseline.toFixed(1)});
  samplePoint.x += (samplePoint.y - 60.0) * uPull * 0.04 * sin(index + 0.7) * (1.0 - descent);
  float ink = glyph(samplePoint, tile);
  if (uTime > 0.0) ink = -blend(-ink, floorY - p.y, 5.0);
  return ink;
}

float puddle(vec2 p, float floorY) {
  if (uTime < 0.0 || uTime > 1.78) return 10000.0;
  float start = uPull * 35.0;
  float contact = 0.59 * pow(clamp((floorY - 61.0 - start) / (floorY + 85.0 - start), 0.02, 1.0),
    1.0 / 1.8);
  float gather = smoothstep(0.64, 1.10, uTime);
  float drain = 1.0 - smoothstep(1.04, 1.78, uTime);
  float spread = smoothstep(contact + 0.06, contact + 0.23, uTime);
  float width = mix(238.0, uSealRadius * 0.31, gather);
  vec2 pool = p - vec2(0.0, floorY + 1.0);
  pool.y += sin(pool.x * 0.037 + uTime * 21.0) * 3.5 * drain * spread;
  float field = spread > 0.0 && drain > 0.0
    ? ellipse(pool, vec2(max(1.0, width * spread), max(0.35, 11.0 * spread * drain)))
    : 10000.0;

  for (int i = 0; i < 6; i++) {
    float index = float(i);
    float t = uTime - contact - index * 0.031;
    float envelope = smoothstep(0.0, 0.13, t) * (1.0 - smoothstep(0.21, 0.60, t));
    if (envelope > 0.0) {
      float center = (index - 2.5) * 83.0;
      field = blend(field, ellipse(p - vec2(center, floorY),
        vec2(25.0 * envelope + 0.5, 9.0 * envelope + 0.35)), 3.0);
      float yaw = sin(index * 7.4 + 1.0);
      float lift = max(0.0, t * (168.0 + 30.0 * yaw) - t * t * 300.0);
      field = blend(field, ellipse(p - vec2(center + yaw * t * 61.0, floorY - lift),
        vec2(4.3 * envelope + 0.3, 6.3 * envelope + 0.3)), 3.0);
    }
  }
  float lift = smoothstep(0.70, 0.98, uTime) * (1.0 - smoothstep(1.04, 1.30, uTime));
  if (lift > 0.0) {
    float height = uSealRadius * 0.20 * lift;
    field = blend(field, ellipse(p - vec2(0.0, floorY - height * 0.60),
      vec2(1.0 + uSealRadius * 0.096 * lift, 1.0 + height)), 5.0);
  }
  return field;
}

vec4 studioSeal(vec2 p) {
  vec2 q = p / uSealRadius;
  if (uTime <= 0.73 || length(q) > 1.012) return vec4(0.0);
  float rise = smoothstep(0.73, 1.86, uTime);
  float settle = 1.0 - smoothstep(1.36, 1.95, uTime);
  float surface = mix(1.04, -1.13, rise);
  surface += (0.063 * sin(q.x * 9.0 + uTime * 12.0) + 0.04 * sin(q.x * 18.0)) * settle * sin(rise * 3.14159);
  float wetEdge = exp(-abs(q.y - surface) * 12.0) * settle;
  vec2 displaced = q + vec2(sin(q.y * 14.0 + uTime * 14.0) * 0.023,
    sin(q.x * 13.0) * 0.017) * wetEdge;
  vec2 fraction = displaced * 0.5 + 0.5;
  vec2 uv = (vec2(140.0, 3.0) + fraction * 1110.0) / vec2(1390.0, 1132.0);
  vec3 original = texture2D(uSeal, uv).rgb;
  float reveal = smoothstep(surface - 0.035, surface + 0.036, q.y);
  float coverage = (1.0 - smoothstep(0.998, 1.007, length(q))) * reveal;
  float opacity = max(max(original.r, original.g), original.b);
  return vec4(original * coverage, opacity * coverage);
}

void main() {
  vec2 p = (vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) - uResolution * 0.5) / uScale;
  float floorY = uSealRadius * 0.97;
  float ink = 10000.0;
  if (uDrain < 0.0 && uTime < 0.83) {
    ${letters}
  }
  if (uDrain < 0.0) {
    ink = blend(ink, puddle(p, floorY), 5.0);
  } else {
    float gather = smoothstep(0.20, 0.75, uDrain);
    float vanish = 1.0 - smoothstep(0.72, 1.0, uDrain);
    if (gather > 0.0 && vanish > 0.0) {
      vec2 pool = p - vec2(0.0, floorY + 1.0);
      pool.y += sin(pool.x * 0.069 + uDrain * 12.0) * 2.0 * gather * vanish;
      ink = ellipse(pool, vec2(max(.001, uSealRadius * .56 * gather * vanish),
        max(.001, uSealRadius * .049 * gather * vanish)));
    }
  }
  float px = 1.0 / uScale;
  float antialias = ${derivatives ? "clamp(fwidth(ink) * 0.65, px * 0.45, px * 1.5)" : "px * 0.8"};
  float coverage = 1.0 - smoothstep(-antialias, antialias, ink);
  vec4 seal = studioSeal(p);
  vec3 inkColor = vec3(0.953, 0.937, 0.906);
  gl_FragColor = vec4(mix(seal.rgb, inkColor, coverage), coverage + seal.a * (1.0 - coverage));
}
`
}

export function createBishopRenderer(canvas: HTMLCanvasElement, logo: HTMLImageElement) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true })
  if (!gl) return

  const program = gl.createProgram()
  const buffer = gl.createBuffer()
  const lettersTexture = gl.createTexture()
  const sealTexture = gl.createTexture()
  const dispose = () => {
    gl.deleteProgram(program)
    gl.deleteBuffer(buffer)
    gl.deleteTexture(lettersTexture)
    gl.deleteTexture(sealTexture)
  }

  try {
    const pixels = makeAtlas()
    if (!program || !buffer || !lettersTexture || !sealTexture || !pixels) {
      dispose()
      return
    }

    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertexShader],
      [gl.FRAGMENT_SHADER, fragmentShader(!!gl.getExtension("OES_standard_derivatives"))],
    ] as const) {
      const shader = gl.createShader(type)
      if (!shader) throw new Error("Could not create the Bishop shader")
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const message = gl.getShaderInfoLog(shader)
        gl.deleteShader(shader)
        throw new Error(message ?? "Could not compile the Bishop shader")
      }
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }

    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? "Could not link the Bishop shader")
    }

    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, "aPosition")
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const bindTexture = (unit: number, texture: WebGLTexture) => {
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    }
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
    bindTexture(0, lettersTexture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, atlasWidth, atlasHeight, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, pixels)
    bindTexture(1, sealTexture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, logo)
    gl.uniform1i(gl.getUniformLocation(program, "uLetters"), 0)
    gl.uniform1i(gl.getUniformLocation(program, "uSeal"), 1)

    const resolution = gl.getUniformLocation(program, "uResolution")
    const scaleUniform = gl.getUniformLocation(program, "uScale")
    const sealRadius = gl.getUniformLocation(program, "uSealRadius")
    const pullUniform = gl.getUniformLocation(program, "uPull")
    const timeUniform = gl.getUniformLocation(program, "uTime")
    const drainUniform = gl.getUniformLocation(program, "uDrain")

    return {
      draw({ pull, time, drain = -1 }: InkFrame) {
        const { width, height } = canvas.getBoundingClientRect()
        if (width === 0 || height === 0) return

        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        const w = Math.max(1, Math.round(width * dpr))
        const h = Math.max(1, Math.round(height * dpr))
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w
          canvas.height = h
        }
        const scale = Math.min(width / wordmarkSpace.width, height / wordmarkSpace.height)
        const diameter = Math.min(width * 0.88, height * 0.84, 420)
        gl.viewport(0, 0, w, h)
        gl.uniform2f(resolution, w, h)
        gl.uniform1f(scaleUniform, scale * dpr)
        gl.uniform1f(sealRadius, diameter / (2 * scale))
        gl.uniform1f(pullUniform, pull)
        gl.uniform1f(timeUniform, time)
        gl.uniform1f(drainUniform, drain)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      },
      dispose,
    }
  } catch (error) {
    console.warn("Bishop ink renderer unavailable", error)
    dispose()
  }
}
