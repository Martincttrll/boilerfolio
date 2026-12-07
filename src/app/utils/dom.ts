export function queryElement(root: ParentNode, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) {
    throw new Error(`Element not found for selector: ${selector}`);
  }
  return element;
}

export function queryElements(
  root: ParentNode,
  selector: string,
): HTMLElement[] {
  const elements = root.querySelectorAll<HTMLElement>(selector);
  return Array.from(elements);
}
