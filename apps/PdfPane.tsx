function pdfSrc(url: string) {
  try {
    const parsed = new URL(url, window.location.origin);
    if (parsed.hostname === 'github.com') {
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts[2] === 'blob' && parts.length >= 5) {
        return `https://raw.githubusercontent.com/${parts[0]}/${parts[1]}/${parts[3]}/${parts.slice(4).join('/')}`;
      }
    }
    return parsed.href;
  } catch {
    return url;
  }
}

export function PdfPane({ url }: { url: string }) {
  const src = pdfSrc(url);
  return (
    <div className="pdf-pane">
      <iframe className="pdf-frame" title="PDF document" src={src} />
    </div>
  );
}
