import { SmoothScroll } from "@animations/SmoothScroll";
import type { CanvasPage } from "@components/Canvas";
import { queryElement } from "@utils/dom";

export default class Page {
  selectors: { element: string; wrapper: string };
  element!: HTMLElement;
  wrapper!: HTMLElement;
  smoothScroll!: SmoothScroll;
  canvasPage?: CanvasPage;
  isVisible = false;

  constructor(selectors: { element: string; wrapper: string }) {
    this.selectors = selectors;
  }

  create() {
    this.element = queryElement(document, this.selectors.element);
    this.wrapper = queryElement(this.element, this.selectors.wrapper);
    this.smoothScroll = new SmoothScroll(this.element, this.wrapper);
  }

  setCanvasPage(canvasPage?: CanvasPage) {
    this.canvasPage = canvasPage;
  }

  show() {
    this.isVisible = true;
    this.addEventListeners();
    return Promise.resolve();
  }

  hide() {
    this.isVisible = false;
    this.removeEventListeners();
    this.smoothScroll.destroy();
    return Promise.resolve();
  }

  onResize() {}
  addDebug() {}
  addEventListeners() {}
  removeEventListeners() {}
}
