"use client";

import { useState } from "react";
import { Play } from "lucide-react";

/** Vidéo YouTube chargée seulement au clic (vignette + domaine nocookie). */
export function YouTubeEmbed({ id, title }: { id: string; title: string }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative w-full aspect-video overflow-hidden bg-black">
      {loaded ? (
        <iframe
          className="absolute inset-0 w-full h-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setLoaded(true)}
          aria-label={`${title} — lire la vidéo`}
          className="absolute inset-0 w-full h-full bg-cover bg-center grid place-items-center group"
          style={{ backgroundImage: `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)` }}
        >
          <span className="w-14 h-14 rounded-full bg-brand-surface text-white grid place-items-center transition-transform group-hover:scale-110">
            <Play fill="currentColor" size={22} />
          </span>
        </button>
      )}
    </div>
  );
}
