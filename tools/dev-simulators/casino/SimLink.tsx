import type { ReactNode } from 'react';

interface SimLinkProps {
  to: string;
  children: ReactNode;
}

export function SimLink({ to, children }: SimLinkProps) {
  return <a href={`#${to}`} className="sim-link">{children}</a>;
}
