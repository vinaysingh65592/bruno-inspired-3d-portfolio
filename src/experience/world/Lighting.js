import * as THREE from 'three';
import { PORTFOLIO } from '../../config/portfolio.js';

export class Lighting {
  constructor(scene) {
    this.scene = scene;
    const { palette } = PORTFOLIO;

    // Warm golden-hour atmospheric fog matching the horizon
    this.scene.fog = new THREE.FogExp2(palette.shadowFog, 0.0052);
    this.scene.background = new THREE.Color(palette.skyHorizon);

    // Sky + warm terracotta bounce hemisphere fill
    this.hemi = new THREE.HemisphereLight('#fff4de', '#c98863', 0.95);
    this.scene.add(this.hemi);

    // Primary golden-hour directional sun casting crisp soft shadows around the buggy
    this.sun = new THREE.DirectionalLight(palette.sunColor, 2.25);
    this.sunOffset = new THREE.Vector3(28, 38, 22);
    this.sun.position.copy(this.sunOffset);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);

    const frustum = 38;
    this.sun.shadow.camera.left = -frustum;
    this.sun.shadow.camera.right = frustum;
    this.sun.shadow.camera.top = frustum;
    this.sun.shadow.camera.bottom = -frustum;
    this.sun.shadow.camera.near = 6;
    this.sun.shadow.camera.far = 115;
    this.sun.shadow.bias = -0.0005;
    this.sun.shadow.normalBias = 0.035;

    this.scene.add(this.sun);
    this.scene.add(this.sun.target);

    // Subtle cool sky rim fill from opposite quadrant for diorama depth
    this.rim = new THREE.DirectionalLight('#b7d8ef', 0.52);
    this.rim.position.set(-28, 16, -24);
    this.scene.add(this.rim);

    // Custom sunlit sky gradient dome shader
    this.skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(185, 32, 20),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uHorizon: { value: new THREE.Color(palette.skyHorizon) },
          uMid: { value: new THREE.Color(palette.skyMid) },
          uZenith: { value: new THREE.Color(palette.skyZenith) },
          uSunDir: { value: this.sunOffset.clone().normalize() },
        },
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
          varying vec3 vWorldPos;
          void main() {
            vec3 dir = normalize(vWorldPos);
            float h = clamp(dir.y, 0.0, 1.0);
            vec3 sky = mix(uHorizon, uMid, smoothstep(0.0, 0.22, h));
            sky = mix(sky, uZenith, smoothstep(0.18, 0.72, h));
            float sunHalo = pow(max(dot(dir, uSunDir), 0.0), 28.0);
            float sunDisc = smoothstep(0.996, 0.999, dot(dir, uSunDir));
            sky += vec3(1.0, 0.93, 0.76) * (sunHalo * 0.45 + sunDisc * 0.85);
            gl_FragColor = vec4(sky, 1.0);
          }
        `,
      })
    );
    this.scene.add(this.skyDome);
  }

  /** Snap shadow frustum around buggy to keep shadows razor-sharp without swimming */
  update(targetPos) {
    const snap = 2.0;
    const x = Math.round(targetPos.x / snap) * snap;
    const z = Math.round(targetPos.z / snap) * snap;
    this.sun.target.position.set(x, 0, z);
    this.sun.position.set(x + this.sunOffset.x, this.sunOffset.y, z + this.sunOffset.z);
    this.skyDome.position.set(targetPos.x, 0, targetPos.z);
  }
}
