// JSON for a <script type="application/ld+json">. Escaping "<" stops stored text such as
// "</script>" from closing the tag.
export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
