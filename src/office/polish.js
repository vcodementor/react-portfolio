// A polished floor: the room mirrored softly, stronger at a low angle, like varnish.
export const polish = {
  name: 'PolishedFloor',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, strength: { value: 0.3 } },
  vertexShader: `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vWorld;
    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float strength;
    varying vec4 vUv;
    varying vec3 vWorld;
    void main() {
      vec2 uv = vUv.xy / vUv.w;
      vec3 sum = vec3(0.0);
      for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++)
        sum += texture2D(tDiffuse, uv + vec2(float(x) * 0.0014, float(y) * 0.0035)).rgb;
      float facing = clamp(normalize(cameraPosition - vWorld).y, 0.0, 1.0);
      gl_FragColor = vec4(sum / 25.0, strength * (0.25 + 0.75 * pow(1.0 - facing, 3.0)));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};
