"use client";

import { ThemeContext } from "@/context/ThemeProvider";
import { useContext, useEffect, useState } from "react";
import { JSX } from "react";

export const cursorColors = { dark: "#00FFAD", light: "#000000" };
export const cursorSizeS = "10px";
export const cursorSizeL = "40px";
export const cursorBorderW = "2px";

export default function Cursor({
  initialCursorColors = cursorColors,
  cursorSizeSmall = cursorSizeS,
  cursorSizeLarge = cursorSizeL,
  initialBorderWidth = cursorBorderW,
}: {
  initialCursorColors?: { dark: string; light: string };
  cursorSizeSmall?: string;
  cursorSizeLarge?: string;
  initialBorderWidth?: string;
}): JSX.Element {
  const { theme } = useContext(ThemeContext);
  const [mousePosition, setMousePosition] = useState<{ x: Number; y: Number }>({
    x: 0,
    y: 0,
  });
  const [cursorSize, setCursorSize] = useState<string>(cursorSizeSmall);
  const [cursorFill, setCursorFill] = useState<boolean>(true);
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(false);

  // eslint-disable-next-line no-unused-vars
  function throttle(callback: (event: MouseEvent) => void, limit: number) {
    var wait = false;
    return function (event: MouseEvent) {
      if (!wait) {
        callback(event);
        wait = true;
        setTimeout(function () {
          wait = false;
        }, limit);
      }
    };
  }

  useEffect(() => {
    function checkIfIsTouchDevice() {
      return "ontouchstart" in window || navigator.maxTouchPoints > 0;
    }

    const handleEnvironmentChange = () => {
      setIsTouchDevice(checkIfIsTouchDevice());
    };

    handleEnvironmentChange();

    window.addEventListener("resize", handleEnvironmentChange);
    window.addEventListener("orientationchange", handleEnvironmentChange);

    return () => {
      window.removeEventListener("resize", handleEnvironmentChange);
      window.removeEventListener("orientationchange", handleEnvironmentChange);
    };
  }, []);

  useEffect(() => {
    if (isTouchDevice) {
      return;
    }

    function mouseMoveHandler(event: MouseEvent) {
      const { clientX, clientY } = event;
      setMousePosition({ x: clientX, y: clientY });
    }
    function handleMouseOver() {
      setCursorSize(cursorSizeLarge);
      setCursorFill(false);
    }
    function handleMouseOut() {
      setCursorSize(cursorSizeSmall);
      setCursorFill(true);
    }

    const throttledMouseMoveHandler = throttle(mouseMoveHandler, 10);
    document.addEventListener("mousemove", throttledMouseMoveHandler);

    const startingLinks = document.querySelectorAll("a");
    startingLinks.forEach((link) => {
      link.addEventListener("mouseover", handleMouseOver);
      link.addEventListener("mouseout", handleMouseOut);
    });

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.addedNodes.length) {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              const element = node as Element;
              if (element.tagName === "A") {
                element.addEventListener("mouseover", handleMouseOver);
                element.addEventListener("mouseout", handleMouseOut);
              }

              const links = element.querySelectorAll("a");
              links.forEach((link) => {
                link.addEventListener("mouseover", handleMouseOver);
                link.addEventListener("mouseout", handleMouseOut);
              });
            }
          });
        }
        if (mutation.removedNodes.length) {
          mutation.removedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              const removedElement = node as Element;
              if (removedElement.tagName === "A") {
                removedElement.removeEventListener(
                  "mouseover",
                  handleMouseOver,
                );
                removedElement.removeEventListener("mouseout", handleMouseOut);
              }

              const links = removedElement.querySelectorAll("a");
              links.forEach((link) => {
                link.removeEventListener("mouseover", handleMouseOver);
                link.removeEventListener("mouseout", handleMouseOut);
              });
            }
          });
        }
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    const handleMouseDown = () => {
      setCursorSize(cursorSizeLarge);
      setCursorFill(false);
    };
    const handleMouseUp = () => {
      setCursorSize(cursorSizeSmall);
      setCursorFill(true);
    };
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mousemove", throttledMouseMoveHandler);
      observer.disconnect();
      startingLinks.forEach((link) => {
        link.removeEventListener("mouseover", handleMouseOver);
        link.removeEventListener("mouseout", handleMouseOut);
      });
    };
  }, [
    cursorSizeSmall,
    theme,
    cursorSizeLarge,
    initialCursorColors,
    isTouchDevice,
  ]);

  return isTouchDevice ? (
    <></>
  ) : (
    <div
      data-testid="cursor"
      style={{
        position: "fixed",
        top: `${mousePosition.y}px`,
        left: `${mousePosition.x}px`,
        height: cursorSize,
        width: cursorSize,
        background: cursorFill ? initialCursorColors[theme] : "transparent",
        borderWidth: initialBorderWidth,
        borderColor: initialCursorColors[theme],
        borderStyle: "solid",
        borderRadius: "100%",
        transform: "translate(-50%, -50%)",
        zIndex: 999,
        pointerEvents: "none",
      }}
    />
  );
}
