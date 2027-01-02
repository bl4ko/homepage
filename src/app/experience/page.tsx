"use client";

import { Experience as ExperienceType, experiences } from "@/constants";
import { CSSProperties, JSX, useEffect, useRef } from "react";

const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * 20;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export default function Experience(): JSX.Element {
  const listRef = useRef<HTMLUListElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const ringRefs = useRef<(SVGCircleElement | null)[]>([]);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const list = listRef.current;
      const line = lineRef.current;
      if (!list || !line) {
        return;
      }

      const viewportHeight = window.innerHeight;
      const listRect = list.getBoundingClientRect();
      const readLine = viewportHeight * 0.85;
      const atBottom =
        window.scrollY + viewportHeight >=
        document.documentElement.scrollHeight - 4;
      const lineProgress = atBottom
        ? 1
        : clamp((readLine - listRect.top) / Math.max(listRect.height, 1), 0.15, 1);

      line.style.transform = `scaleY(${lineProgress.toFixed(4)})`;

      for (let i = 0; i < itemRefs.current.length; i++) {
        const item = itemRefs.current[i];
        const ring = ringRefs.current[i];
        if (!item || !ring) {
          continue;
        }
        const rect = item.getBoundingClientRect();
        const itemProgress = atBottom
          ? 1
          : clamp(
              (viewportHeight * 0.95 - rect.top) /
                Math.max(rect.height * 0.65, 1),
              0,
              1,
            );
        ring.style.strokeDashoffset = (
          CIRCLE_CIRCUMFERENCE *
          (1 - itemProgress)
        ).toFixed(2);
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  return (
    <div className="my-12">
      <div className="w-[75%] mx-auto relative">
        <div
          ref={lineRef}
          className="absolute left-9 top-1 w-[4px] h-full bg-cyan origin-top shadow-3xl will-change-transform transition-transform duration-300 ease-out"
        />
        <ul
          ref={listRef}
          className="w-full flex flex-col items-start justify-between ml-6 sm:ml-4 md:ml-2 lg:ml-0"
        >
          {experiences.map((experience: ExperienceType, index: number) => {
            const style = {
              "--stagger-delay": `${index * 95}ms`,
            } as CSSProperties;

            return (
              <li
                key={`experience-${index}`}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                className="my-8 first:mt-0 last:mb-0 w-full pl-16 sm:pl-0 sm:w-[60%] sm:mx-auto flex flex-col items-start sm:items-center justify-between"
              >
                <figure className="absolute left-0 stroke-cyan">
                  <svg
                    className="-rotate-90"
                    width="75"
                    height="75"
                    viewBox="0 0 100 100"
                    aria-hidden="true"
                  >
                    <circle
                      cx="75"
                      cy="50"
                      r="20"
                      className="stroke-cyan stroke-[3px] fill-none opacity-35"
                    />
                    <circle
                      ref={(el) => {
                        ringRefs.current[index] = el;
                      }}
                      cx="75"
                      cy="50"
                      r="20"
                      strokeDasharray={CIRCLE_CIRCUMFERENCE}
                      strokeDashoffset={0}
                      className="stroke-[5px] fill-primary transition-[stroke-dashoffset] duration-300 ease-out"
                    />
                    <circle
                      cx="75"
                      cy="50"
                      r="10"
                      className="animate-pulse stroke-1 fill-cyan"
                    />
                  </svg>
                </figure>
                <div style={style} className="stagger-item">
                  <h3 className="capitalize font-bold text-xl sm:text-2xl">
                    {experience.position}&nbsp;
                    {experience.companyLink ? (
                      <a
                        className="text-cyan capitalize"
                        target="_blank"
                        rel="noopener noreferrer"
                        href={experience.companyLink}
                      >
                        @{experience.company}
                      </a>
                    ) : (
                      <span className="text-cyan capitalize">
                        @{experience.company}
                      </span>
                    )}
                  </h3>
                  <span className="capitalize font-medium text-gray">
                    {experience.time} | {experience.address}
                  </span>
                  <p className="font-medium w-full">{experience.work}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
