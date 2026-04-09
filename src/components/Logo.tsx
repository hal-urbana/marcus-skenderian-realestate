"use client";

import React from "react";
import Image from "next/image";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  link?: boolean;
  showSubtitle?: boolean;
}

const dimensions = {
  sm: { height: 40, width: 200 },
  md: { height: 60, width: 300 },
  lg: { height: 80, width: 400 },
};

// The official Marcus Skenderian logo from marcusskenderian.com
// Light version (used on dark backgrounds) — retrieved from the site's CDN
const LOGO_URL =
  "https://media-production.lp-cdn.com/cdn-cgi/image/format=auto,quality=85/https://media-production.lp-cdn.com/media/211ab4c3-5a78-41a6-8001-ac430ffa495b";

export default function Logo({ size = "md", link = false }: LogoProps) {
  const dim = dimensions[size];

  if (link) {
    return (
      <a
        href="/"
        className="flex items-center gap-3 hover:opacity-80 transition-opacity"
      >
        <Image
          src={LOGO_URL}
          alt="Marcus Skenderian Real Estate"
          width={dim.width}
          height={dim.height}
          style={{ objectFit: "contain" }}
          priority
        />
      </a>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Image
        src={LOGO_URL}
        alt="Marcus Skenderian Real Estate"
        width={dim.width}
        height={dim.height}
        style={{ objectFit: "contain" }}
        priority
      />
    </div>
  );
}
