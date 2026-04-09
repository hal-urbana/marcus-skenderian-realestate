"use client";

import { useEffect } from "react";
import Image from "next/image";

const LOGO_URL =
  "https://media-production.lp-cdn.com/cdn-cgi/image/format=auto,quality=85/https://media-production.lp-cdn.com/media/211ab4c3-5a78-41a6-8001-ac430ffa495b";

export default function LandingPage() {
  useEffect(() => {
    // Redirect to the main app after a short delay
    setTimeout(() => {
      window.location.href = "/";
    }, 2000);
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#001a33] to-[#004470] flex flex-col items-center justify-center px-4">
      <div className="text-center space-y-6">
        <div className="mb-8">
          <Image
            src={LOGO_URL}
            alt="Marcus Skenderian Real Estate"
            width={320}
            height={80}
            style={{ objectFit: "contain", filter: "brightness(0) invert(1)" }}
            priority
          />
        </div>
        <p className="text-xl text-blue-200">
          Laguna Beach Real Estate
        </p>
        <div className="w-16 h-1 bg-[#E63946] mx-auto rounded-full animate-bounce" />
        <p className="text-white/60 text-sm">
          Loading...
        </p>
      </div>
    </main>
  );
}
