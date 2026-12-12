import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · OTAKUVERSE` : 'OTAKUVERSE · Anime news & discovery';
  }, [title]);
}
