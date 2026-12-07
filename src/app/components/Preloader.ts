import gsap from "gsap";
import { queryElement } from "@utils/dom";

type Asset = HTMLImageElement | HTMLVideoElement | HTMLAudioElement;

export const preloaded = new Map<string, Asset>();

export class Preloader extends EventTarget {
  element = queryElement(document, ".preloader");
  barInner = queryElement(this.element, ".preloader__bar__inner");
  percent = queryElement(this.element, ".preloader__percent");
  progress = { value: 0 };
  minDisplayTime = 1500;
  disabled = this.element.dataset.disabled === "true";

  constructor() {
    super();
    document.body.style.visibility = "visible";
  }

  async load(assets: string[] = []) {
    if (this.disabled) {
      this.dispatchEvent(new Event("completed"));
      this.dispatchEvent(new Event("animationCompleted"));
      this.element.remove();
      return;
    }

    const startTime = performance.now();

    await this.loadAssets(assets);

    const elapsed = performance.now() - startTime;
    const delay = Math.max(0, this.minDisplayTime - elapsed);
    setTimeout(() => this.onLoaded(), delay);
  }

  loadAssets(assets: string[]) {
    if (assets.length === 0) {
      this.updateCounter(100);
      return Promise.resolve();
    }

    let loaded = 0;

    const onAssetLoad = () => {
      loaded++;
      gsap.to(this.progress, {
        value: Math.round((loaded / assets.length) * 100),
        duration: 0.3,
        onUpdate: () => this.updateCounter(Math.round(this.progress.value)),
      });
    };

    return Promise.all(
      assets.map((src) => this.loadAsset(src).then(onAssetLoad)),
    );
  }

  loadAsset(src: string) {
    return new Promise<void>((resolve) => {
      let asset: Asset;
      let loadEvent: string;

      if (/\.(mp3|wav|ogg)$/.test(src)) {
        asset = new Audio();
        asset.preload = "auto";
        loadEvent = "canplaythrough";
      } else if (/\.(mp4|webm)$/.test(src)) {
        asset = document.createElement("video");
        asset.preload = "auto";
        loadEvent = "loadeddata";
      } else {
        asset = new Image();
        loadEvent = "load";
      }

      asset.crossOrigin = "anonymous";
      asset.addEventListener(
        loadEvent,
        () => {
          preloaded.set(src, asset);
          resolve();
        },
        { once: true },
      );
      asset.addEventListener("error", () => resolve(), { once: true });
      asset.src = src;
    });
  }

  updateCounter(value: number) {
    this.percent.textContent = `${value}%`;
    this.barInner.style.width = `${value}%`;
  }

  onLoaded() {
    this.dispatchEvent(new Event("completed"));

    gsap.to(this.element, {
      autoAlpha: 0,
      duration: 0.5,
      delay: 0.5,
      ease: "power2.inOut",
      onComplete: () => {
        this.dispatchEvent(new Event("animationCompleted"));
        this.element.remove();
      },
    });
  }
}
