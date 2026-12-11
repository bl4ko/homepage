"use client";
import { ViewTransition } from "react";
import { usePathname } from "next/navigation";

export default function SlideShow({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <ViewTransition
      key={path}
      enter="page-slide-enter"
      exit="page-slide-exit"
      default="none"
    >
      <article>{children}</article>
    </ViewTransition>
  );
}
