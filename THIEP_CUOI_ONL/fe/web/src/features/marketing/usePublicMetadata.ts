import { usePageMetadata } from "../../hooks/usePageMetadata";

export function usePublicMetadata(
  title: string,
  path: string,
  description: string,
) {
  usePageMetadata({
    title,
    brand: "Lovea",
    canonicalOrigin: window.location.origin,
    canonicalPath: path,
    description,
  });
}
