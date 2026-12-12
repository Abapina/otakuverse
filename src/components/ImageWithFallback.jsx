import { useState } from 'react';
import { ImageOff } from 'lucide-react';

/** An image that shows a tidy placeholder if the URL is missing or fails to load. */
export default function ImageWithFallback({ src, alt = '', className = '', label, ...rest }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-panel-2 via-panel to-ink p-3 text-center text-faint ${className}`} role="img" aria-label={alt}>
        <ImageOff className="h-6 w-6" aria-hidden />
        {label && <span className="line-clamp-2 text-xs font-medium">{label}</span>}
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} className={className} {...rest} />;
}
