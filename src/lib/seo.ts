export const SITE_URL = "https://cameroon-culture-verification-hub.lovable.app";
export const SITE_NAME = "ICOM UNESCO Cameroun";

export function pageHead(path: string, title: string, description: string, options: { noindex?: boolean; type?: string; schema?: Record<string, unknown> } = {}) {
  const url = new URL(path, SITE_URL).href;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { property: "og:locale", content: "fr_CM" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      ...(options.noindex ? [{ name: "robots", content: "noindex, follow" }] : []),
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: options.noindex ? [] : [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          { "@type": options.type ?? "WebPage", "@id": `${url}#page`, url, name: title, description, inLanguage: "fr", isPartOf: { "@id": `${SITE_URL}/#website` }, ...options.schema },
          ...(path === "/" ? [] : [{ "@type": "BreadcrumbList", itemListElement: [
            { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: title.split(" — ")[0], item: url },
          ] }]),
        ],
      }),
    }],
  };
}
