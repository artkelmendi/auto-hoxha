"use client";

import { useEffect, useRef } from "react";
import { asset } from "@/lib/asset";

/*
  The hero's main picture: a C43 AMG interior at night with red ambient light, as a silent
  6-second boomerang (forward, then the same shot backwards, so the loop never jumps).
  Made by tools/hero-video.sh from a 2.4 s stretch of the source clip: cropped above
  its caption, no audio, 720 px, ~400 KB (WebM first, MP4 for Safari).

  It only plays while on screen. Weak phones (html.lowfx), data saver and reduced motion
  get the still poster frame instead.
*/
export default function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current!;
    const root = document.documentElement;
    const still =
      root.classList.contains("lowfx") || root.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return;
    const play = () => v.play().catch(() => {});
    const io = new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? play() : v.pause()));
    io.observe(v);
    const vis = () => (document.hidden ? v.pause() : play());
    document.addEventListener("visibilitychange", vis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  return (
    <video
      ref={ref}
      className="hero-video"
      muted
      loop
      playsInline
      preload="auto"
      poster={asset("/img/hero-c43-poster.webp")}
      aria-label="Mercedes C43 AMG nga brenda, natën, me dritë ambienti të kuqe"
      disablePictureInPicture
    >
      <source src={asset("/video/hero-c43.webm")} type="video/webm" />
      <source src={asset("/video/hero-c43.mp4")} type="video/mp4" />
    </video>
  );
}
