import gsap from "gsap";
import type Page from "@classes/Page";
import Home from "@pages/Home";
import Contact from "@pages/Contact";
import { Navigation } from "@components/Navigation";
import { Preloader } from "@components/Preloader";
import Canvas from "@components/Canvas";
import { queryElement } from "@utils/dom";

class App {
  content = queryElement(document, ".content");
  template = this.getTemplate(this.content);
  url = window.location.pathname;
  isFetching = false;

  pages: Record<string, Page> = {
    home: new Home(),
    contact: new Contact(),
  };
  page = this.getPage(this.template);

  preloader = new Preloader();
  navigation = new Navigation(this.template);
  canvas = new Canvas(this.template);

  constructor() {
    console.log("©2026 - Boilerplate by MartinCtrl");

    this.page.create();

    this.preloader.addEventListener("completed", this.onPreloaded, { once: true });
    this.preloader.addEventListener(
      "animationCompleted",
      this.onPreloaderAnimationCompleted,
      { once: true },
    );
    this.preloader.load();

    this.addEventListeners();
    this.addDebug();

    gsap.ticker.add(this.update);
  }

  getTemplate(content: HTMLElement) {
    const template = content.dataset.template;
    if (!template) throw new Error("Missing data-template on .content");
    return template;
  }

  getPage(template: string) {
    const page = this.pages[template];
    if (!page) throw new Error(`No page registered for template: ${template}`);
    return page;
  }

  update = () => {
    this.canvas.update(this.page.smoothScroll.scroll);
  };

  /**
   * Events.
   */

  onPreloaded = () => {
    this.onResize();
    this.canvas.onPreloaded();
    this.page.setCanvasPage(this.canvas.canvasPage);
  };

  onPreloaderAnimationCompleted = () => {
    this.page.show();
  };

  onResize = () => {
    this.page.onResize();
    this.canvas.onResize();
  };

  onPopState = () => {
    this.onChange(window.location.pathname, false);
  };

  async onChange(url: string, push = true) {
    const { pathname } = new URL(url, window.location.origin);
    if (this.isFetching || pathname === this.url) return;

    this.isFetching = true;

    try {
      const [response] = await Promise.all([
        window.fetch(url),
        this.page.hide(),
      ]);
      if (!response.ok) throw new Error(`Error fetching page: ${url}`);

      const html = await response.text();
      const newDocument = new DOMParser().parseFromString(html, "text/html");
      const newContent = queryElement(newDocument, ".content");
      const newTemplate = this.getTemplate(newContent);

      // Astro puts each page's scoped CSS in <head>, which is not swapped with .content
      this.addMissingStyles(newDocument);

      this.content.replaceWith(newContent);
      this.content = newContent;
      this.template = newTemplate;
      this.url = pathname;
      document.title = newDocument.title;

      if (push) window.history.pushState({}, "", url);

      this.navigation.onChange(this.template);

      this.page = this.getPage(this.template);
      this.page.create();
      this.onResize();
      this.page.show();

      this.canvas.onChange(this.template);
      this.page.setCanvasPage(this.canvas.canvasPage);
    } catch (error) {
      console.error(error);
      window.location.href = url;
    } finally {
      this.isFetching = false;
    }
  }

  addMissingStyles(newDocument: Document) {
    const currentStyles = Array.from(
      document.head.querySelectorAll("link[rel='stylesheet'], style"),
      (style) => style.outerHTML,
    );

    newDocument.head
      .querySelectorAll("link[rel='stylesheet'], style")
      .forEach((style) => {
        if (!currentStyles.includes(style.outerHTML)) {
          document.head.appendChild(style);
        }
      });
  }

  onLinkClick = (event: MouseEvent) => {
    if (!(event.target instanceof Element)) return;

    const link = event.target.closest("a");
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;

    const url = new URL(link.href);
    if (url.origin !== window.location.origin) return;
    if (url.hash && url.pathname === window.location.pathname) return;

    event.preventDefault();
    this.onChange(url.href);
  };

  addEventListeners() {
    document.addEventListener("click", this.onLinkClick);
    window.addEventListener("popstate", this.onPopState, { passive: true });
    window.addEventListener("resize", this.onResize);
  }

  addDebug() {
    if (!import.meta.env.DEV) return;
    Object.values(this.pages).forEach((page) => page.addDebug());
  }
}

new App();
