"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { GithubIcon, HamburgerIcon } from "./icons";
import ThemeToggleButton from "./icons/theme-toggle-button";

interface LinkItemProps {
  href: string;
  path: string;
  children: React.ReactNode;
  target?: string;
  className?: string;
  morphPill?: boolean;
  toggleMenu?: () => void;
}

function LinkItem({
  href,
  path,
  children,
  className = "",
  morphPill = false,
  toggleMenu,
  ...props
}: LinkItemProps) {
  const active = path === href;

  function handleClick() {
    if (toggleMenu) {
      toggleMenu();
    }
  }

  return (
    <Link
      className={`relative rounded-full px-3 py-2 transition-colors duration-200 ${
        active
          ? `${morphPill ? "" : "bg-cyan/15 "}text-cyan font-bold`
          : "text-text-primary hover:text-cyan"
      } ${className}`}
      href={href}
      {...props}
      onClick={handleClick}
    >
      {active && morphPill && (
        <span
          aria-hidden="true"
          className="nav-active-pill pointer-events-none absolute inset-0 rounded-full bg-cyan/15"
        />
      )}
      <span className="relative z-[1] inline-flex items-center gap-1">
        {children}
      </span>
    </Link>
  );
}

export default function Navbar() {
  const path = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  function toggleMenu() {
    setIsOpen((open) => !open);
  }

  return (
    <nav className="items-center fixed w-full z-10 backdrop-blur-sm md:py-3 sm:py-2">
      <div className="w-full flex justify-between mx-auto items-center px-4 max-w-6xl">
        <div className="hidden sm:flex flex-1 space-x-4 md:mt-0">
          <LinkItem href="/" path={path} morphPill>
            Home
          </LinkItem>
          <LinkItem href="/projects" path={path} morphPill>
            Projects
          </LinkItem>
          <LinkItem href="/experience" path={path} morphPill>
            Experience
          </LinkItem>
          <LinkItem href="https://blog.bl4ko.com" path={path}>
            Blog
          </LinkItem>
          <LinkItem
            target="_blank"
            href="https://github.com/bl4ko/homepage"
            path={path}
            className="pl-1"
          >
            <GithubIcon />
            Code
          </LinkItem>
        </div>

        <div className="flex flex-wrap justify-end items-center w-full">
          <ThemeToggleButton />
          <div className="ml-1 sm:hidden">
            <button
              type="button"
              onClick={toggleMenu}
              className="focus:outline-hidden p-1 text-text-primary cursor-pointer"
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
            >
              <HamburgerIcon width="32" height="32" />
            </button>
            {isOpen && (
              <div className="mobile-menu-enter absolute right-0 mt-2 w-48 bg-tertiary rounded-md shadow-lg mr-1 border border-green/20 text-sm">
                <ul>
                  <li className="px-4 py-2 hover:bg-secondary transition-colors duration-150">
                    <LinkItem href="/" path={path} toggleMenu={toggleMenu}>
                      Home
                    </LinkItem>
                  </li>
                  <li className="px-4 py-2 hover:bg-secondary transition-colors duration-150">
                    <LinkItem
                      href="/projects"
                      path={path}
                      toggleMenu={toggleMenu}
                    >
                      Projects
                    </LinkItem>
                  </li>
                  <li className="px-4 py-2 hover:bg-secondary transition-colors duration-150">
                    <LinkItem
                      href="/experience"
                      path={path}
                      toggleMenu={toggleMenu}
                    >
                      Experience
                    </LinkItem>
                  </li>
                  <li className="px-4 py-2 hover:bg-secondary transition-colors duration-150">
                    <LinkItem
                      href="https://blog.bl4ko.com"
                      path={path}
                      toggleMenu={toggleMenu}
                    >
                      Blog
                    </LinkItem>
                  </li>
                  <li className="px-4 py-2 hover:bg-secondary transition-colors duration-150">
                    <LinkItem
                      target="_blank"
                      href="https://github.com/bl4ko/homepage"
                      path={path}
                      className="pl-1"
                      toggleMenu={toggleMenu}
                    >
                      <GithubIcon />
                      Code
                    </LinkItem>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
