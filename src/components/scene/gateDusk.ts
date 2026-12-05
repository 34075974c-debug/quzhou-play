import type * as Three from "three";

/** Static dusk radiance is filtered once, so wet masonry can reflect the cool sky and street lanterns. */
export function gateDusk(T: typeof Three, renderer: Three.WebGLRenderer, scene: Three.Scene, distant: Three.Texture | null) {
  const width = 128, height = 64;
  const pixels = new Float32Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const sky = Math.max(0, (y / height - .5) * 2);
    const horizon = Math.exp(-(((y / height - .52) / .084) ** 2));
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const moon = Math.exp(-(((u - .4) / .12) ** 2) - (((y / height - .76) / .1) ** 2));
      const light = [.214, .24, .272, .29].reduce((sum, angle) =>
        sum + Math.exp(-(((u - angle) / .006) ** 2) - (((y / height - .535) / .023) ** 2)), 0);
      const i = (y * width + x) * 4;
      pixels[i] = .065 + .20 * sky + .32 * horizon + moon * 1.1 + light * 3.6;
      pixels[i + 1] = .078 + .29 * sky + .36 * horizon + moon * 1.3 + light * 1.55;
      pixels[i + 2] = .10 + .51 * sky + .46 * horizon + moon * 1.6 + light * .48;
      pixels[i + 3] = 1;
    }
  }
  const source = new T.DataTexture(pixels, width, height, T.RGBAFormat, T.FloatType);
  source.mapping = T.EquirectangularReflectionMapping;
  source.needsUpdate = true;
  const generator = new T.PMREMGenerator(renderer);
  const env = generator.fromEquirectangular(source);
  generator.dispose();
  source.dispose();
  scene.environment = env.texture;
  scene.environmentIntensity = .68;
  if (distant) {
    distant.colorSpace = T.SRGBColorSpace;
    distant.wrapS = T.RepeatWrapping;
    distant.repeat.set(400 / 246, 240 / 88);
    distant.offset.set(.5 - 200 / 246, (-108 + 5) / 88);
    distant.needsUpdate = true;
  }
  const sky = new T.MeshBasicMaterial({ color: distant ? 0xffffff : 0x354352, map: distant, fog: false, toneMapped: false });
  const blue = new T.HemisphereLight(0xd4e5ff, 0x36372f, .62);
  const moon = new T.DirectionalLight(0xc6d7f2, 1.5);
  moon.position.set(-10, 16, 4);
  const rim = new T.DirectionalLight(0xe0bc93, .65);
  rim.position.set(5, 8, -10);
  scene.add(blue, moon, rim);
  return { sky, dispose() { scene.environment = null; env.dispose(); } };
}
