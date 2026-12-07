import * as THREE from "three";
import Home from "./Home";
import Contact from "./Contact";

export interface Sizes {
  width: number;
  height: number;
}

export interface CanvasPage {
  update(scroll: number): void;
  onResize(sizes: Sizes): void;
  show(): void;
  hide(): void;
}

export default class Canvas {
  template: string;
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera: THREE.PerspectiveCamera;
  sizes: Sizes = { width: 0, height: 0 };
  home?: Home;
  contact?: Contact;
  canvasPage?: CanvasPage;

  constructor(template: string) {
    this.template = template;

    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    this.renderer.domElement.classList.add("webgl");
    document.body.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000,
    );
    this.camera.position.set(0, 0, 5);

    this.onResize();
  }

  update(scroll: number) {
    this.canvasPage?.update(scroll);
    this.renderer.render(this.scene, this.camera);
  }

  /**
   * Events.
   */

  onPreloaded() {
    this.home = new Home({ scene: this.scene, sizes: this.sizes });
    this.contact = new Contact({ scene: this.scene, sizes: this.sizes });
    this.onChange(this.template);
  }

  onResize() {
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();

    const fov = this.camera.fov * (Math.PI / 180);
    const height = 2 * Math.tan(fov / 2) * this.camera.position.z;
    const width = height * this.camera.aspect;

    this.sizes = { width, height };
    this.home?.onResize(this.sizes);
    this.contact?.onResize(this.sizes);
  }

  onChange(template: string) {
    this.template = template;
    this.canvasPage?.hide();
    if (template === "home") {
      this.canvasPage = this.home;
    } else if (template === "contact") {
      this.canvasPage = this.contact;
    } else {
      this.canvasPage = undefined;
    }
    this.canvasPage?.show();
  }
}
