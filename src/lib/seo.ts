import { siteUrl } from "@/data/site";

export const DEFAULT_OG_IMAGE = `${siteUrl}/og/ethmar.jpg`;

/**
 * Head tags for a public page: title, description, canonical address and the link-preview card.
 * Every content route calls this, so no page goes out without a preview image.
 */
export function pageHead({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  imageAlt = "مبادرة إثمار — جامعة الملك سعود",
  imageSize = { width: 1200, height: 630 },
}: {
  title: string;
  description: string;
  /** Path on this site, starting with "/". */
  path: string;
  image?: string;
  imageAlt?: string;
  imageSize?: { width: number; height: number };
}) {
  const url = `${siteUrl}${path}`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { property: "og:site_name", content: "مبادرة إثمار" },
      { property: "og:locale", content: "ar_SA" },
      { property: "og:image", content: image },
      { property: "og:image:width", content: String(imageSize.width) },
      { property: "og:image:height", content: String(imageSize.height) },
      { property: "og:image:alt", content: imageAlt },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: image },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
