import Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(0);

export class SmoothScroll {
  lenis: Lenis;
  scroll = 0;

  constructor(wrapper: HTMLElement, content: HTMLElement) {
    this.lenis = new Lenis({
      wrapper,
      content,
      lerp: 0.07,
      autoRaf: false,
    });

    this.lenis.on("scroll", () => {
      this.scroll = this.lenis.scroll;
      ScrollTrigger.update();
    });

    ScrollTrigger.defaults({ scroller: wrapper });
    gsap.ticker.add(this.update);
  }

  update = (time: number) => {
    this.lenis.raf(time * 1000);
  };

  destroy() {
    gsap.ticker.remove(this.update);
    this.lenis.destroy();
  }
}
