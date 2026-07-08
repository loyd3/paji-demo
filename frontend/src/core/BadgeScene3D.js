import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * Three.js 3D 谷子预览：OrbitControls 拖拽旋转 + 自动旋转开关 + 翻转
 */
export class BadgeScene3D {
  #animationId = null;
  #resizeObserver = null;
  #productType = 'badge';
  #faceMaterial = null;
  #meshGroup = new THREE.Group();
  #autoRotate = true;
  #floatAnim = true;
  #baseY = 0;
  #controls = null;

  constructor(container) {
    this.container = container;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x14101f);
    this.scene.fog = new THREE.Fog(0x14101f, 4, 9);

    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 20);
    this.camera.position.set(0, 0.6, 3.2);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;';
    this.container.appendChild(this.renderer.domElement);

    this.#controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.#controls.enableDamping = true;
    this.#controls.dampingFactor = 0.08;
    this.#controls.enablePan = false;
    this.#controls.enableZoom = true;
    this.#controls.enableRotate = true;
    this.#controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    this.#controls.minDistance = 1.6;
    this.#controls.maxDistance = 7;
    this.#controls.autoRotate = true;
    this.#controls.autoRotateSpeed = 2.2;
    this.#controls.target.set(0, 0, 0);

    const ambient = new THREE.AmbientLight(0xffffff, 0.55);
    const key = new THREE.DirectionalLight(0xffd4f0, 1.1);
    key.position.set(3, 5, 4);
    const rim = new THREE.DirectionalLight(0x818cf8, 0.6);
    rim.position.set(-3, 2, -2);

    this.scene.add(ambient, key, rim);
    this.scene.add(this.#meshGroup);

    this.#buildMesh('badge');
    this.#fitToView();
    this.#startLoop();
    this.#observeResize();
    this.#handleResize();
  }

  get autoRotate() {
    return this.#autoRotate;
  }

  setAutoRotate(enabled) {
    this.#autoRotate = enabled;
    this.#controls.autoRotate = enabled;
    if (!enabled) {
      this.#floatAnim = false;
      this.#meshGroup.position.y = this.#baseY;
    } else {
      this.#floatAnim = true;
    }
  }

  toggleAutoRotate() {
    this.setAutoRotate(!this.#autoRotate);
    return this.#autoRotate;
  }

  flipHorizontal() {
    this.#meshGroup.scale.x *= -1;
  }

  flipVertical() {
    this.#meshGroup.scale.z *= -1;
  }

  resetView() {
    this.#meshGroup.rotation.set(0, 0, 0);
    this.#meshGroup.scale.set(
      Math.sign(this.#meshGroup.scale.x) || 1,
      Math.abs(this.#meshGroup.scale.y) || 1,
      Math.sign(this.#meshGroup.scale.z) || 1,
    );
    this.#fitToView();
  }

  resize() {
    this.#handleResize(true);
    this.#fitToView();
  }

  setProductType(type) {
    if (this.#productType === type) return;
    this.#productType = type;
    this.#clearMesh();
    this.#buildMesh(type);
    this.resetView();
  }

  updateTexture(dataUrl) {
    if (!dataUrl || !this.#faceMaterial) return;

    const loader = new THREE.TextureLoader();
    loader.load(dataUrl, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      if (this.#faceMaterial.map) this.#faceMaterial.map.dispose();
      this.#faceMaterial.map = texture;
      this.#faceMaterial.needsUpdate = true;
    });
  }

  dispose() {
    if (this.#animationId) cancelAnimationFrame(this.#animationId);
    this.#resizeObserver?.disconnect();
    this.#controls?.dispose();
    this.#clearMesh();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  #buildMesh(type) {
    const placeholder = this.#createPlaceholderTexture();

    this.#faceMaterial = new THREE.MeshStandardMaterial({
      map: placeholder,
      metalness: type === 'badge' ? 0.35 : 0.05,
      roughness: type === 'badge' ? 0.45 : 0.15,
      transparent: type === 'standee',
      opacity: type === 'standee' ? 0.95 : 1,
    });

    if (type === 'standee') {
      const board = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.75), this.#faceMaterial);
      board.position.y = 0.55;

      const baseMat = new THREE.MeshStandardMaterial({
        color: 0x2a2438,
        metalness: 0.2,
        roughness: 0.6,
      });
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.55), baseMat);
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 0.12), baseMat);
      slot.position.set(0, 0.28, 0);

      this.#meshGroup.add(board, base, slot);
    } else {
      const face = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 0.95, 0.1, 64),
        this.#faceMaterial,
      );
      face.rotation.x = Math.PI / 2;

      const rimMat = new THREE.MeshStandardMaterial({
        color: 0xd4d4e0,
        metalness: 0.85,
        roughness: 0.25,
      });
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.04, 12, 64), rimMat);

      const pin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.08, 24),
        rimMat,
      );
      pin.position.z = -0.1;

      this.#meshGroup.add(face, rim, pin);
    }
  }

  #createPlaceholderTexture() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, '#ff8fb8');
    grad.addColorStop(1, '#7c3aed');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PAJI', size / 2, size / 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  #clearMesh() {
    this.#meshGroup.clear();
    if (this.#faceMaterial) {
      this.#faceMaterial.map?.dispose();
      this.#faceMaterial.dispose();
      this.#faceMaterial = null;
    }
  }

  #startLoop() {
    const animate = () => {
      this.#animationId = requestAnimationFrame(animate);

      if (this.#floatAnim && this.#autoRotate) {
        this.#meshGroup.position.y = this.#baseY + Math.sin(Date.now() * 0.0015) * 0.04;
      }

      this.#controls.update();
      this.renderer.render(this.scene, this.camera);
    };
    animate();
  }

  #observeResize() {
    this.#resizeObserver = new ResizeObserver(() => this.#handleResize());
    this.#resizeObserver.observe(this.container);
  }

  #handleResize(forceFit = false) {
    const rect = this.container.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width || this.container.clientWidth || 0));
    const height = Math.max(1, Math.floor(rect.height || this.container.clientHeight || 0));
    if ((!width || !height) && !forceFit) return;

    const w = width || 320;
    const h = height || 360;

    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
  }

  #fitToView() {
    this.#meshGroup.position.set(0, 0, 0);

    const box = new THREE.Box3().setFromObject(this.#meshGroup);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());

    this.#meshGroup.position.set(-center.x, -center.y, -center.z);
    this.#baseY = this.#meshGroup.position.y;

    this.#controls.target.set(0, 0, 0);

    const maxDim = Math.max(size.x, size.y, size.z);
    const fovRad = (this.camera.fov * Math.PI) / 180;
    const distance = (maxDim / 2 / Math.tan(fovRad / 2)) * 1.35;
    this.camera.position.set(0, 0, Math.max(distance, 2.5));
    this.#controls.update();
  }
}
