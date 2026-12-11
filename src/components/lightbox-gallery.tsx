"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";

export function LightboxGallery({ images, label }: { images: string[]; label: string }) {
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (active === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowRight") setActive((i) => (i === null ? null : (i + 1) % images.length));
      if (event.key === "ArrowLeft") setActive((i) => (i === null ? null : (i - 1 + images.length) % images.length));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [active, images.length]);

  if (images.length === 0) return null;

  const move = (direction: -1 | 1) =>
    setActive((current) => (current === null ? null : (current + direction + images.length) % images.length));

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {images.map((src, index) => (
          <button
            key={src}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`${label} ${index + 1} — agrandir`}
            className="relative aspect-square overflow-hidden bg-[#111] group"
          >
            <Image
              src={src}
              alt={`${label} ${index + 1}`}
              fill
              sizes="(max-width: 760px) 50vw, 33vw"
              className="object-cover grayscale transition duration-500 group-hover:grayscale-0 group-hover:scale-105"
            />
          </button>
        ))}
      </div>

      {active !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${label} ${active + 1}`}
          className="fixed inset-0 z-[100] bg-black/95 grid place-items-center p-5"
          onClick={() => setActive(null)}
        >
          <button
            autoFocus
            type="button"
            onClick={() => setActive(null)}
            aria-label="Fermer la galerie"
            className="absolute top-5 right-5 w-11 h-11 grid place-items-center border border-[#555] text-white hover:border-brand"
          >
            <X />
          </button>
          <button
            type="button"
            onClick={(event) => { event.stopPropagation(); move(-1); }}
            aria-label="Photo précédente"
            className="absolute left-3 md:left-8 w-11 h-11 grid place-items-center border border-[#555] text-white hover:border-brand"
          >
            <ChevronLeft />
          </button>
          <div className="relative w-full max-w-4xl h-[70vh]" onClick={(event) => event.stopPropagation()}>
            <Image src={images[active]} alt={`${label} ${active + 1}`} fill sizes="90vw" className="object-contain" />
          </div>
          <button
            type="button"
            onClick={(event) => { event.stopPropagation(); move(1); }}
            aria-label="Photo suivante"
            className="absolute right-3 md:right-8 w-11 h-11 grid place-items-center border border-[#555] text-white hover:border-brand"
          >
            <ChevronRight />
          </button>
          <span className="absolute bottom-5 text-[11px] tracking-[2px] text-[#bbb]">{active + 1} / {images.length}</span>
        </div>
      )}
    </>
  );
}
