import gsap from "gsap";
import { queryElement, queryElements } from "@utils/dom";

export class Navigation {
  navigation = queryElement(document, ".nav__wrapper");
  menuBtn = queryElement(document, ".nav__menu__btn");
  menuText = queryElement(document, ".nav__menu__btn__text.menu");
  closeText = queryElement(document, ".nav__menu__btn__text.close");
  menuWrapper = queryElement(document, ".nav__menu__wrapper");
  links = queryElements(document, ".nav__menu__link");
  menuTimeline: gsap.core.Timeline;
  isMenuOpen = false;
  isAnimating = false;

  constructor(template: string) {
    this.menuTimeline = this.createTimeline();
    this.show();
    this.onChange(template);
    this.addEventListeners();
  }

  createTimeline() {
    const timeline = gsap.timeline({
      paused: true,
      onComplete: () => {
        this.isAnimating = false;
        this.isMenuOpen = true;
      },
      onReverseComplete: () => {
        this.menuWrapper.style.display = "none";
        this.isAnimating = false;
        this.isMenuOpen = false;
      },
    });

    timeline
      .to(this.menuText, { y: -20, opacity: 0, duration: 0.3, ease: "power2.in" }, 0)
      .fromTo(
        this.closeText,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.3, ease: "power2.out" },
      )
      .to(this.menuWrapper, { autoAlpha: 1, duration: 0.5, ease: "power2.out" }, "<")
      .fromTo(
        this.links,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.1,
          duration: 0.5,
          ease: "power2.out",
          pointerEvents: "all",
        },
        "-=0.4",
      );

    return timeline;
  }

  show() {
    this.navigation.classList.add("active");
  }

  hide() {
    this.navigation.classList.remove("active");
  }

  onChange(template: string) {
    this.links.forEach((link) => {
      const href = link.getAttribute("href") ?? "";
      const isActive =
        template === "home" ? href === "/" : href.includes(template);
      link.classList.toggle("current", isActive);
    });
  }

  toggleMenu = () => {
    if (this.isAnimating) return;
    this.isAnimating = true;

    if (this.isMenuOpen) {
      this.menuTimeline.reverse();
    } else {
      this.menuWrapper.style.display = "flex";
      this.menuTimeline.play();
    }
  };

  addEventListeners() {
    this.menuBtn.addEventListener("click", this.toggleMenu);

    this.menuWrapper.addEventListener("click", (event) => {
      if (event.target === this.menuWrapper) this.toggleMenu();
    });

    this.links.forEach((link) => {
      link.addEventListener("click", this.toggleMenu);
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && this.isMenuOpen) this.toggleMenu();
    });
  }
}
