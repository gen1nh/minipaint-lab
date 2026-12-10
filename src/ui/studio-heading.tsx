import type { ReactNode, RefObject } from 'react';

export function StudioHeading({
  title,
  description,
  headingRef,
  children,
}: {
  title: string;
  description: string;
  headingRef?: RefObject<HTMLHeadingElement | null>;
  children?: ReactNode;
}) {
  return (
    <header className="tool-heading">
      <div>
        <h1 ref={headingRef} tabIndex={-1}>
          {title}
        </h1>
        <p>{description}</p>
      </div>
      {children}
    </header>
  );
}
