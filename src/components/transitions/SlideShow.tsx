"use client";

import { ViewTransition, useEffect } from "react";
import { usePathname } from "next/navigation";

let hasNavigated = false;

export default function SlideShow({ children }: { children: React.ReactNode }) {
  const path = usePathname();

  useEffect(() => {
    hasNavigated = true;
  }, [path]);

  return (
    <ViewTransition
      key={path}
      enter="page-slide-enter"
      exit="page-slide-exit"
      default="none"
    >
      <article className={hasNavigated ? "route-entered" : undefined}>
        {children}
      </article>
    </ViewTransition>
  );
}
