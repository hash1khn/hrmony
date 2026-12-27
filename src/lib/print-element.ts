/**
 * Prints one element on its own, without menus or an open dialog around it.
 * `title` becomes the suggested file name when the person saves it as a PDF.
 */
export function printElement(element: HTMLElement, title: string) {
  const root = document.createElement('div');
  root.className = 'print-root';
  root.append(element.cloneNode(true));
  document.body.append(root);

  const previousTitle = document.title;
  document.title = title;
  window.addEventListener(
    'afterprint',
    () => {
      root.remove();
      document.title = previousTitle;
    },
    { once: true },
  );
  window.print();
}
