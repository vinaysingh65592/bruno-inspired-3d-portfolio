import * as THREE from 'three';

export class Renderer {
  constructor(canvas, sizes, scene, camera) {
    this.canvas = canvas;
    this.sizes = sizes;
    this.scene = scene;
    this.camera = camera;

    this.instance = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });

    this.instance.setPixelRatio(Math.min(this.sizes.pixelRatio, 2));
    this.instance.setSize(this.sizes.width, this.sizes.height);
    this.instance.outputColorSpace = THREE.SRGBColorSpace;
    this.instance.toneMapping = THREE.ACESFilmicToneMapping;
    this.instance.toneMappingExposure = 1.05;
    this.instance.shadowMap.enabled = true;
    this.instance.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  resize() {
    this.instance.setPixelRatio(Math.min(this.sizes.pixelRatio, 2));
    this.instance.setSize(this.sizes.width, this.sizes.height);
  }

  setExposure(value) {
    this.instance.toneMappingExposure = value;
  }

  render() {
    this.instance.render(this.scene, this.camera.instance);
  }

  dispose() {
    this.instance.dispose();
  }
}
