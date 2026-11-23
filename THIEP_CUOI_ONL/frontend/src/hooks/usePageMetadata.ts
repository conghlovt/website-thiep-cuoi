import { useEffect } from 'react';

interface PageMetadataOptions {
  title: string;
  description: string;
  canonicalPath?: string;
  noIndex?: boolean;
}

export function usePageMetadata({
  title,
  description,
  canonicalPath = '/',
  noIndex = false,
}: PageMetadataOptions): void {
  useEffect(() => {
    document.title = `${title} | Chung Đôi`;

    let metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = description;

    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = `https://chungdoi.com${canonicalPath}`;

    let robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (noIndex) {
      if (!robotsMeta) {
        robotsMeta = document.createElement('meta');
        robotsMeta.name = 'robots';
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.content = 'noindex, nofollow';
    } else if (robotsMeta) {
      robotsMeta.content = 'index, follow';
    }
  }, [title, description, canonicalPath, noIndex]);
}

