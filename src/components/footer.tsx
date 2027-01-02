"use client";

export default function Footer() {
  return (
    <footer className="text-center opacity-[0.4] text-sm mt-5">
      &copy; <span suppressHydrationWarning>{new Date().getFullYear()}</span>{" "}
      bl4ko, Gašper Oblak. All rights reserved.
    </footer>
  );
}
