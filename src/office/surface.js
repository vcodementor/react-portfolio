import { Data3DTexture, LinearFilter, RedFormat, RepeatWrapping, TextureLoader } from 'three';

// Real surfaces for office.glb: soft shade in corners and under furniture, grain in wood, unevenness in paint.
// The shade comes from assets-src/ao.py; GRID must match it.
export const GRID = { low: [-21, 0, -18], size: [168, 22, 232], cell: 0.25 };
const glsl = (list) => `vec3(${list.map((n) => n.toFixed(3)).join(', ')})`;
const span = GRID.size.map((n) => n * GRID.cell);

const wood = /^(F1D9B5|C9A27A|7A5C43)_/;
const paint = /^(EDE8DF|CFCAC0|D9E6FC|D6EDDC|FEF1CC|EAECED|DFDFE0|D5E4FC|D2EBD9|FEF0C7|E8EAEB|DBDCDD|F3F1EC|D8D3C8|B4B0A8|E6E0D4)_/;
const others = { '55585C': 'asphalt', BFD3E8: 'towers', B9CDE2: 'view', DCEBFA: 'pane' };
const city = /^(8FB2CC|3A424C|C7A14E|9A4A3E|DCE3E8|A5654E)_0\.3/; // downtown blocks
export const isFar = (name) => /^(BFD3E8|C3CAD0|EEF1F3)_0/.test(name) || city.test(name);
export const kindOf = (name) => others[name.split('_')[0]] || (city.test(name) && 'city') || (wood.test(name) ? 'wood' : paint.test(name) ? 'paint' : 'plain');

// photographed relief (polyhaven.com, CC0), and how many metres one picture covers
const reliefs = { wood: ['/textures/wood_nor.jpg', 1.2], paint: ['/textures/plaster_nor.jpg', 2] };
export const reliefOf = (kind) => reliefs[kind]?.[0] || null;

// The picture is grey, so one of its four channels holds everything.
export const toGrid = (pixels) => Uint8Array.from({ length: pixels.length / 4 }, (_, i) => pixels[i * 4]);

const noise = `
  float speck(vec3 p) {
    p = fract(p * 0.3183 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float cloud(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(speck(i), speck(i + vec3(1, 0, 0)), f.x), mix(speck(i + vec3(0, 1, 0)), speck(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(speck(i + vec3(0, 0, 1)), speck(i + vec3(1, 0, 1)), f.x), mix(speck(i + vec3(0, 1, 1)), speck(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }`;
// fine detail fades with distance, so it never flickers
const details = {
  plain: '',
  wood: `
    float near = 1.0 - smoothstep(6.0, 16.0, distance(cameraPosition, vSpot));
    float grain = cloud(vSpot * vec3(1.1, 16.0, 16.0)) * 0.6 + cloud(vSpot * vec3(3.0, 60.0, 60.0)) * 0.4 * near + 0.2 * (1.0 - near);
    diffuseColor.rgb *= 0.78 + 0.4 * grain;
    roughnessFactor = clamp(roughnessFactor + (grain - 0.5) * 0.3, 0.05, 1.0);`,
  paint: `
    float worn = cloud(vSpot * 0.9) * 0.6 + cloud(vSpot * 4.0) * 0.4;
    diffuseColor.rgb *= 0.95 + 0.08 * worn;
    roughnessFactor = clamp(roughnessFactor + (worn - 0.4) * 0.35, 0.05, 1.0);`,
  asphalt: `
    float near = 1.0 - smoothstep(5.0, 18.0, distance(cameraPosition, vSpot));
    float patchy = cloud(vSpot * vec3(0.25, 1.0, 0.9)) * 0.6 + cloud(vSpot * 2.1) * 0.4;
    diffuseColor.rgb *= 0.72 + 0.4 * patchy + (cloud(vSpot * 42.0) - 0.5) * 0.35 * near;
    roughnessFactor = 0.62 + 0.3 * patchy;`,
  towers: '',
  view: '',
  city: '',
  pane: '',
};
// Most parts have no texture coordinates, so the picture is laid on from three sides; wood runs along x, as its grain does.
const bend = (size) => `
    vec3 weight = pow(abs(normalize(vFacing)), vec3(4.0));
    weight /= weight.x + weight.y + weight.z;
    vec3 at = vSpot / ${size.toFixed(1)};
    vec2 sideways = texture2D(relief, at.zy).xy * 2.0 - 1.0;
    vec2 upward = texture2D(relief, at.zx).xy * 2.0 - 1.0;
    vec2 ahead = texture2D(relief, at.yx).xy * 2.0 - 1.0;
    vec3 tilt = vec3(0.0, sideways.yx) * weight.x + vec3(upward.y, 0.0, upward.x) * weight.y + vec3(ahead.yx, 0.0) * weight.z;
    float close = 1.0 - smoothstep(6.0, 16.0, distance(cameraPosition, vSpot));
    normal = normalize(normal + mat3(viewMatrix) * tilt * reliefStrength * close);`;
// light from buildings; the paint is black at night, which is how these know
const glow = {
  // far blocks in the haze: windows faint by day, some lit at night
  towers: `
    vec3 side = abs(normalize(vFacing));
    vec2 pane = vec2(side.x > side.z ? vSpot.z : vSpot.x, vSpot.y) / vec2(0.8, 1.1);
    vec2 within = abs(fract(pane) - 0.5);
    float glass = step(within.x, 0.3) * step(within.y, 0.28) * step(side.y, 0.5);
    float lamp = step(0.72, speck(vec3(floor(pane), 3.0)));
    bool night = diffuseColor.r + diffuseColor.g < 0.001;
    totalEmissiveRadiance = night ? mix(totalEmissiveRadiance, vec3(0.75, 0.5, 0.2), glass * lamp * 0.5) : totalEmissiveRadiance * (1.0 - 0.12 * glass);`,
  get view() { return this.towers.replace('vec2(0.8, 1.1)', 'vec2(0.16, 0.2)'); }, // the same blocks, small, behind the room windows
  // downtown: floors, mullions, and glass that mirrors a brighter sky higher up
  city: `
    vec3 side = abs(normalize(vFacing));
    vec2 pane = vec2(side.x > side.z ? vSpot.z : vSpot.x, vSpot.y) / vec2(1.0, 2.5);
    vec2 soft = fwidth(pane) + 0.01;
    vec2 within = abs(fract(pane) - 0.5);
    float glass = (1.0 - smoothstep(0.45 - soft.x, 0.45 + soft.x, within.x)) * (1.0 - smoothstep(0.36 - soft.y, 0.36 + soft.y, within.y)) * step(side.y, 0.5);
    float each = speck(vec3(floor(pane), 7.0));
    bool night = diffuseColor.r + diffuseColor.g < 0.001;
    vec3 sheen = mix(diffuseColor.rgb * 0.5, vec3(0.5, 0.68, 0.88), 0.25 + 0.4 * smoothstep(4.0, 40.0, vSpot.y)) * (0.8 + 0.3 * each);
    if (night) totalEmissiveRadiance = mix(totalEmissiveRadiance, mix(vec3(0.9, 0.62, 0.28), vec3(0.6, 0.72, 0.85), step(0.9, each)), glass * step(0.62, each) * (0.25 + 0.5 * fract(each * 7.0)));
    else {
      totalEmissiveRadiance = mix(totalEmissiveRadiance, sheen * 0.62, glass);
      diffuseColor.rgb *= 1.0 - 0.75 * glass;
    }`,
  // the office windows seen from the street mirror the other side of it
  pane: `
    if (vSpot.z > 16.5 && vFacing.z > 0.5) {
      vec3 ray = normalize(vSpot - cameraPosition);
      float across = (vSpot.x + ray.x / max(-ray.z, 0.1) * 26.0) / 5.5;
      float block = speck(vec3(floor(across), 2.0, 5.0));
      float high = vSpot.y + ray.y / max(-ray.z, 0.1) * 26.0;
      float mirrored = smoothstep(0.0, 0.25, 3.0 + block * 7.0 - high);
      bool night = diffuseColor.r + diffuseColor.g < 0.001;
      float bay = speck(vec3(floor(vSpot.x / 1.91), 1.0, 4.0));
      totalEmissiveRadiance *= night ? (0.45 + 0.4 * bay) * smoothstep(-1.5, 3.6, vSpot.y) : mix(1.1, 0.5 + 0.2 * block, mirrored * 0.8);
      diffuseColor.rgb *= 1.0 - 0.5 * mirrored;
    }`,
};

export function createSurface() {
  const shade = { value: null };
  const strength = { value: 0 }; // plain until the picture has arrived
  const relief = Object.fromEntries(Object.keys(reliefs).map((kind) => [kind, { picture: { value: null }, strength: { value: 0 } }]));
  let texture;
  let gone = false;

  // `detail` is off on phones: they get the shade only
  const apply = (material, detail) => {
    const kind = detail ? kindOf(material.name || '') : 'plain';
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { shade, shadeStrength: strength });
      if (relief[kind]) Object.assign(shader.uniforms, { relief: relief[kind].picture, reliefStrength: relief[kind].strength });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vSpot;\nvarying vec3 vFacing;')
        .replace('#include <project_vertex>', `#include <project_vertex>
          vSpot = (modelMatrix * vec4(transformed, 1.0)).xyz;
          #ifdef STANDARD
            vFacing = mat3(modelMatrix) * objectNormal;
          #else
            vFacing = vec3(0.0, -1.0, 0.0); // the ceiling
          #endif`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform highp sampler3D shade;
          uniform float shadeStrength;
          varying vec3 vSpot;
          varying vec3 vFacing;
          ${relief[kind] ? 'uniform sampler2D relief;\nuniform float reliefStrength;' : ''}
          ${kind === 'plain' ? '' : noise}`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${relief[kind] ? bend(reliefs[kind][1]) : ''}`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${details[kind]}`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${glow[kind] || ''}`)
        .replace('#include <aomap_fragment>', `#include <aomap_fragment>
          vec3 cell = (vSpot + normalize(vFacing) * 0.16 - ${glsl(GRID.low)}) / ${glsl(span)};
          // a flat wall sees half of the sphere, so half open is fully lit
          float open = all(equal(cell, clamp(cell, 0.0, 1.0))) ? smoothstep(0.1, 0.6, texture(shade, cell.xzy).r) : 1.0;
          open = mix(1.0, 0.12 + 0.88 * open, shadeStrength);
          reflectedLight.indirectDiffuse *= open;
          reflectedLight.indirectSpecular *= open;
          reflectedLight.directDiffuse *= mix(1.0, open, 0.65);`);
    };
    material.customProgramCacheKey = () => `surface-${kind}`;
  };

  const load = (url, done) => {
    const image = new Image();
    image.onload = () => {
      if (gone) return;
      const [x, y, z] = GRID.size;
      const canvas = Object.assign(document.createElement('canvas'), { width: x, height: y * z });
      const ctx = canvas.getContext('2d');
      if (!ctx || image.width !== x || image.height !== y * z) return; // the office looks fine without it
      ctx.drawImage(image, 0, 0);
      texture = new Data3DTexture(toGrid(ctx.getImageData(0, 0, x, y * z).data), x, z, y);
      Object.assign(texture, { format: RedFormat, minFilter: LinearFilter, magFilter: LinearFilter, unpackAlignment: 1, needsUpdate: true });
      shade.value = texture;
      strength.value = 1;
      done?.();
    };
    image.src = url;
  };

  // flat until the pictures have arrived, and if they never do
  const loadRelief = (done) => Object.entries(relief).forEach(([kind, { picture, strength: depth }]) => {
    new TextureLoader().load(reliefOf(kind), (map) => {
      if (gone) {
        map.dispose();
        return;
      }
      map.wrapS = map.wrapT = RepeatWrapping;
      map.anisotropy = 4;
      picture.value = map;
      depth.value = 2.5;
      done?.();
    });
  });

  const dispose = () => {
    gone = true;
    Object.values(relief).forEach(({ picture }) => picture.value?.dispose());
    texture?.dispose();
  };
  return { apply, load, loadRelief, dispose };
}
