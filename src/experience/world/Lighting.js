import * as THREE from 'three';

const DAY_COLORS = {
  horizon: new THREE.Color('#ffe6c4'),
  mid: new THREE.Color('#ffd3a0'),
  zenith: new THREE.Color('#74b1da'),
  fog: new THREE.Color('#f4dfbe'),
  hemiSky: new THREE.Color('#fff5e0'),
  hemiGround: new THREE.Color('#b68b67'),
  sun: new THREE.Color('#fff2d1'),
  rim: new THREE.Color('#b6d6f0'),
};

const NIGHT_COLORS = {
  horizon: new THREE.Color('#1d2c54'),
  mid: new THREE.Color('#121d3b'),
  zenith: new THREE.Color('#070c1c'),
  fog: new THREE.Color('#14203e'),
  hemiSky: new THREE.Color('#5c7ed4'),
  hemiGround: new THREE.Color('#1c2438'),
  sun: new THREE.Color('#b8d0ff'),
  rim: new THREE.Color('#ffaa75'),
};

export class Lighting {
  constructor(scene, renderer, initialMode = 'day') {
    this.scene = scene;
    this.renderer = renderer;
    this.targetNight = initialMode === 'night' ? 1 : 0;
    this.nightFactor = this.targetNight;

    // Gentle low-density fog so zoomed-out views & distant stations never vanish
    this.fog = new THREE.FogExp2(DAY_COLORS.fog.getHex(), 0.0021);
    this.scene.fog = this.fog;
    this.scene.background = DAY_COLORS.horizon.clone();

    this.hemi = new THREE.HemisphereLight(DAY_COLORS.hemiSky, DAY_COLORS.hemiGround, 0.95);
    this.scene.add(this.hemi);

    // Properly sized shadow frustum tracking the buggy cleanly (no shadow acne / popping)
    this.sun = new THREE.DirectionalLight(DAY_COLORS.sun, 2.2);
    this.sunOffset = new THREE.Vector3(32, 46, 26);
    this.sun.position.copy(this.sunOffset);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);

    const frustum = 44;
    this.sun.shadow.camera.left = -frustum;
    this.sun.shadow.camera.right = frustum;
    this.sun.shadow.camera.top = frustum;
    this.sun.shadow.camera.bottom = -frustum;
    this.sun.shadow.camera.near = 6;
    this.sun.shadow.camera.far = 160;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.04;

    this.scene.add(this.sun);
    this.scene.add(this.sun.target);

    this.rim = new THREE.DirectionalLight(DAY_COLORS.rim, 0.5);
    this.rim.position.set(-34, 20, -28);
    this.scene.add(this.rim);

    // Sky dome shader with sun disc/moon halo (frustumCulled = false so it never vanishes)
    this.skyUniforms = {
      uHorizon: { value: DAY_COLORS.horizon.clone() },
      uMid: { value: DAY_COLORS.mid.clone() },
      uZenith: { value: DAY_COLORS.zenith.clone() },
      uSunDir: { value: this.sunOffset.clone().normalize() },
      uNight: { value: this.nightFactor },
    };

    this.skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(520, 32, 20),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: this.skyUniforms,
        vertexShader: /* glsl */ `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uHorizon;
          uniform vec3 uMid;
          uniform vec3 uZenith;
          uniform vec3 uSunDir;
          uniform float uNight;
          varying vec3 vWorldPos;
          void main() {
            vec3 dir = normalize(vWorldPos);
            float h = clamp(dir.y, 0.0, 1.0);
            vec3 sky = mix(uHorizon, uMid, smoothstep(0.0, 0.22, h));
            sky = mix(sky, uZenith, smoothstep(0.18, 0.72, h));

            float halo = pow(max(dot(dir, uSunDir), 0.0), mix(28.0, 48.0, uNight));
            float disc = smoothstep(0.9965, 0.999, dot(dir, uSunDir));
            vec3 bodyCol = mix(vec3(1.0, 0.93, 0.76), vec3(0.82, 0.90, 1.0), uNight);
            sky += bodyCol * (halo * mix(0.45, 0.28, uNight) + disc * mix(0.85, 0.7, uNight));

            gl_FragColor = vec4(sky, 1.0);
          }
        `,
      })
    );
    this.skyDome.frustumCulled = false;
    this.scene.add(this.skyDome);

    // Twinkling night starfield fading smoothly in Night Mode
    const starCount = 420;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44;
      const r = 460;
      starPos[i * 3] = Math.cos(theta) * Math.sin(phi) * r;
      starPos[i * 3 + 1] = Math.cos(phi) * r + 20;
      starPos[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * r;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.starMat = new THREE.PointsMaterial({
      color: '#e8f0ff',
      size: 2.2,
      transparent: true,
      opacity: this.nightFactor * 0.9,
      depthWrite: false,
      fog: false,
    });
    this.stars = new THREE.Points(starGeo, this.starMat);
    this.stars.frustumCulled = false;
    this.scene.add(this.stars);

    this._applyBlend(this.nightFactor);
  }

  setMode(mode) {
    this.targetNight = mode === 'night' ? 1 : 0;
  }

  isNight() {
    return this.targetNight > 0.5;
  }

  _applyBlend(n) {
    this.skyUniforms.uHorizon.value.lerpColors(DAY_COLORS.horizon, NIGHT_COLORS.horizon, n);
    this.skyUniforms.uMid.value.lerpColors(DAY_COLORS.mid, NIGHT_COLORS.mid, n);
    this.skyUniforms.uZenith.value.lerpColors(DAY_COLORS.zenith, NIGHT_COLORS.zenith, n);
    this.skyUniforms.uNight.value = n;

    this.fog.color.lerpColors(DAY_COLORS.fog, NIGHT_COLORS.fog, n);
    this.fog.density = THREE.MathUtils.lerp(0.0021, 0.0028, n);
    this.scene.background.lerpColors(DAY_COLORS.horizon, NIGHT_COLORS.horizon, n);

    this.hemi.color.lerpColors(DAY_COLORS.hemiSky, NIGHT_COLORS.hemiSky, n);
    this.hemi.groundColor.lerpColors(DAY_COLORS.hemiGround, NIGHT_COLORS.hemiGround, n);
    this.hemi.intensity = THREE.MathUtils.lerp(0.95, 0.42, n);

    this.sun.color.lerpColors(DAY_COLORS.sun, NIGHT_COLORS.sun, n);
    this.sun.intensity = THREE.MathUtils.lerp(2.2, 0.55, n);

    this.rim.color.lerpColors(DAY_COLORS.rim, NIGHT_COLORS.rim, n);
    this.rim.intensity = THREE.MathUtils.lerp(0.5, 0.25, n);

    this.starMat.opacity = n * 0.92;
    this.renderer?.setExposure(THREE.MathUtils.lerp(1.06, 0.98, n));
  }

  update(dt, targetPos) {
    // Smooth Day/Night transition
    const speed = 1 - Math.exp(-3.4 * dt);
    if (Math.abs(this.nightFactor - this.targetNight) > 0.001) {
      this.nightFactor = THREE.MathUtils.lerp(this.nightFactor, this.targetNight, speed);
      this._applyBlend(this.nightFactor);
    }

    // Snap directional shadow camera in texel-aligned steps to eliminate swimming
    const snap = 2.0;
    const x = Math.round(targetPos.x / snap) * snap;
    const z = Math.round(targetPos.z / snap) * snap;
    this.sun.target.position.set(x, 0, z);
    this.sun.position.set(x + this.sunOffset.x, this.sunOffset.y, z + this.sunOffset.z);

    this.skyDome.position.set(targetPos.x, 0, targetPos.z);
    this.stars.position.set(targetPos.x, 0, targetPos.z);
    return this.nightFactor;
  }
}
