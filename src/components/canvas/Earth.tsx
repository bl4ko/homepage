"use client";

import { useEffect, useRef, useState } from "react";

const EARTH_MODEL_URL = "/models/planet/planet-v1.glb";

let modelBufferPromise: Promise<ArrayBuffer> | null = null;

function loadModelBuffer(retriesLeft = 1): Promise<ArrayBuffer> {
  if (!modelBufferPromise) {
    modelBufferPromise = fetch(EARTH_MODEL_URL, {
      credentials: "same-origin",
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.arrayBuffer();
      })
      .catch((error) => {
        modelBufferPromise = null;
        if (retriesLeft > 0) {
          return loadModelBuffer(retriesLeft - 1);
        }
        throw error;
      });
  }
  return modelBufferPromise;
}

export default function EarthCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">(
    "loading",
  );

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) {
      return;
    }

    let cancelled = false;
    let cleanup = () => {};

    Promise.all([import("./earthScene"), loadModelBuffer()])
      .then(([{ mountEarthScene }, buffer]) => {
        if (cancelled) {
          return;
        }
        cleanup = mountEarthScene(
          container,
          canvas,
          buffer,
          () => setStatus("ready"),
          () => setStatus("unavailable"),
        );
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("unavailable");
        }
      });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-[180px] md:h-[180px] lg:h-[250px] flex items-center justify-center"
    >
      {status === "loading" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute w-28 h-28 lg:w-40 lg:h-40 rounded-full border border-cyan/20 bg-secondary/20 animate-pulse"
        />
      )}
      {status !== "unavailable" && (
        <canvas
          ref={canvasRef}
          className={`block w-full h-full cursor-grab active:cursor-grabbing transition-opacity duration-300 ${
            status === "ready" ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}
