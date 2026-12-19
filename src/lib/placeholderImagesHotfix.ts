/**
 * HOTFIX: when a record has no image, the backend returns a placeholder under
 * `/storage/images/default/` (e.g. default.webp), and those files are missing on
 * the staging server (403). Hide such images instead of showing a broken image
 * icon. Remove this file and its call in main.tsx once the backend serves the
 * placeholders or returns null.
 */
export function hideMissingPlaceholderImages() {
  // Image load/error events don't bubble, so listen in the capture phase
  document.addEventListener(
    "error",
    (event) => {
      const image = event.target;
      if (
        image instanceof HTMLImageElement &&
        image.src.includes("/storage/images/default/")
      ) {
        image.style.visibility = "hidden";
        image.dataset.placeholderHidden = "true";
      }
    },
    true,
  );

  // The same <img> can later receive a real image; show it again once it loads
  document.addEventListener(
    "load",
    (event) => {
      const image = event.target;
      if (image instanceof HTMLImageElement && image.dataset.placeholderHidden) {
        image.style.visibility = "";
        delete image.dataset.placeholderHidden;
      }
    },
    true,
  );
}
