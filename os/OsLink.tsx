import type { ReactNode } from 'react';
import { useOsBrowser } from './OsBrowser';

export function OsLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const { openUrl } = useOsBrowser();
  return (
    <a
      href={href}
      className={className}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        openUrl(href);
      }}
    >
      {children}
    </a>
  );
}
