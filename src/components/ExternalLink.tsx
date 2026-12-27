import type { ReactNode } from 'react';

// Keep the local, unsaved draft available while readers consult another site.
export default function ExternalLink({ href, children, className }: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer" title="Öffnet in einem neuen Tab">
      {children}<span className="sr-only"> (öffnet in einem neuen Tab)</span>
    </a>
  );
}
