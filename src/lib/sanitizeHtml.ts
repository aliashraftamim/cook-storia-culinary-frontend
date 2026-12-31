/**
 * Lightweight HTML sanitizer for user-authored rich text (Quill output).
 *
 * No new dependency: parses with DOMParser in the browser, drops dangerous
 * elements (script/iframe/object/embed/form/link/meta/style/…), strips
 * event-handler attributes (on*), inline styles, srcdoc, and any
 * javascript:/vbscript:/data:text/html URLs. On the server (no DOMParser)
 * it falls back to regex stripping of the same vectors.
 */

const DANGEROUS_TAGS = new Set([
  "script",
  "iframe",
  "object",
  "embed",
  "form",
  "link",
  "meta",
  "style",
  "base",
  "title",
  "noscript",
  "template",
  "svg",
  "math",
  "video",
  "audio",
  "source",
  "track",
  "button",
  "input",
  "select",
  "textarea",
]);

const URL_ATTRS = new Set([
  "href",
  "src",
  "action",
  "formaction",
  "xlink:href",
  "poster",
  "background",
  "cite",
]);

const isDangerousUrl = (value: string) => {
  // Browsers ignore whitespace/control chars inside the scheme.
  const normalized = value.replace(/[\u0000-\u0020]+/g, "").toLowerCase();

  return (
    normalized.startsWith("javascript:") ||
    normalized.startsWith("vbscript:") ||
    normalized.startsWith("data:text/html") ||
    normalized.startsWith("data:image/svg")
  );
};

const regexFallback = (html: string) =>
  html
    .replace(
      /<\s*(script|iframe|object|embed|form|link|meta|style|base|title|noscript|template|svg|math)[\s\S]*?(?:<\/\s*\1\s*>|\/>|>)/gi,
      ""
    )
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\sstyle\s*=\s*("[^"]*"|'[^']*')/gi, "")
    .replace(/\ssrcdoc\s*=\s*("[^"]*"|'[^']*')/gi, "")
    .replace(
      /\s(href|src|action|formaction)\s*=\s*("|')\s*(?:javascript:|vbscript:|data:text\/html)[\s\S]*?\2/gi,
      ""
    );

export function sanitizeHtml(html?: string | null): string {
  if (!html) return "";
  if (typeof DOMParser === "undefined") return regexFallback(html);

  const doc = new DOMParser().parseFromString(html, "text/html");

  doc.body.querySelectorAll("*").forEach((el) => {
    if (DANGEROUS_TAGS.has(el.tagName.toLowerCase())) {
      el.remove();

      return;
    }
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();

      if (
        name.startsWith("on") ||
        name === "style" ||
        name === "srcdoc" ||
        (URL_ATTRS.has(name) && isDangerousUrl(attr.value))
      ) {
        el.removeAttribute(attr.name);
      }
    });
    // Links opening a new tab must not get window.opener access.
    if (el.tagName.toLowerCase() === "a") {
      el.setAttribute("rel", "noopener noreferrer");
    }
  });

  return doc.body.innerHTML;
}

/** True when Quill HTML has no visible text (e.g. "<p><br></p>"). */
export function isEmptyHtml(html?: string | null): boolean {
  if (!html) return true;

  return (
    html
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/gi, " ")
      .trim().length === 0
  );
}
