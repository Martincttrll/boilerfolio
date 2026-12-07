import Page from "@classes/Page";
import { queryElement } from "@utils/dom";

export default class Home extends Page {
  title!: HTMLElement;

  constructor() {
    super({ element: ".home", wrapper: ".home__wrapper" });
  }

  create() {
    super.create();
    this.title = queryElement(this.element, ".home__title");
  }
}
