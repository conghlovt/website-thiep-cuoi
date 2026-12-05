import { useEffect } from "react";

interface PageMetadataOptions {
  title: string;
  description: string;
  canonicalPath?: string;
  noIndex?: boolean;
  brand?: string;
  canonicalOrigin?: string;
}

export function usePageMetadata({
  title,
  description,
  canonicalPath = "/",
  noIndex = false,
  brand = "Lovea",
  canonicalOrigin = window.location.origin,
}: PageMetadataOptions): void {
  useEffect(() => {
    document.title = `${title} | ${brand}`;

    let metaDesc = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]',
    );
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.name = "description";
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = description;

    let canonicalLink = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.rel = "canonical";
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = `${canonicalOrigin}${canonicalPath}`;
    for (const [property, content] of Object.entries({
      "og:title": `${title} | ${brand}`,
      "og:description": description,
      "og:site_name": brand,
      "og:url": canonicalLink.href,
    })) {
      let tag = document.querySelector<HTMLMetaElement>(
        `meta[property="${property}"]`,
      );
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute("property", property);
        document.head.appendChild(tag);
      }
      tag.content = content;
    }

    let robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]',
    );
    if (noIndex) {
      if (!robotsMeta) {
        robotsMeta = document.createElement("meta");
        robotsMeta.name = "robots";
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.content = "noindex, nofollow";
    } else if (robotsMeta) {
      robotsMeta.content = "index, follow";
    }
  }, [title, description, canonicalPath, noIndex, brand, canonicalOrigin]);
}
