// JSON.stringify leaves "<" as is, so user-written text containing
// "</script>" would close the JSON-LD tag and run as HTML.
export function serializeJsonLd(jsonLd: object): string {
  return JSON.stringify(jsonLd).replace(/</g, "\\u003c");
}
