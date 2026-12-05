import { useState, type ImgHTMLAttributes } from "react";

export function LoveaImage(props: ImgHTMLAttributes<HTMLImageElement>) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <span
        className={`${props.className ?? ""} lovea-image-fallback`}
        style={props.style}
        role={props.alt ? "img" : undefined}
        aria-label={props.alt || undefined}
        aria-hidden={!props.alt || undefined}
      >
        Thiệp cưới Lovea
      </span>
    );
  return <img {...props} onError={() => setFailed(true)} />;
}
