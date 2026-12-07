import * as THREE from "three";
import type { CanvasPage, Sizes } from "@components/Canvas";

export default class Contact implements CanvasPage {
  scene: THREE.Scene;
  sizes: Sizes;
  group = new THREE.Group();
  mesh: THREE.Mesh;

  constructor({ scene, sizes }: { scene: THREE.Scene; sizes: Sizes }) {
    this.scene = scene;
    this.sizes = sizes;

    this.mesh = new THREE.Mesh(
      new THREE.TorusGeometry(1.2, 0.4, 64, 128),
      new THREE.MeshNormalMaterial(),
    );
    this.group.add(this.mesh);
  }

  update(_scroll: number) {
    this.mesh.rotation.x += 0.01;
    this.mesh.rotation.y += 0.01;
  }

  onResize(sizes: Sizes) {
    this.sizes = sizes;
  }

  show() {
    this.scene.add(this.group);
  }

  hide() {
    this.scene.remove(this.group);
  }
}
