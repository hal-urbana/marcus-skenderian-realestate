"use client";

import React, { useState } from "react";

export default function InfoPage() {
  const [activeTab, setActiveTab] = useState<"home" | "events" | "culture">("home");

  const activeContent = {
    home: (
      <>
        <div className="space-y-8">
          <div className="bg-gradient-to-r from-[#004470] to-[#007BFF] rounded-2xl p-8 text-white">
            <h2 className="text-4xl font-black mb-4">Discover Laguna Beach, CA</h2>
            <p className="text-xl text-blue-100 mb-6">
              Where coastal beauty meets California luxury living
            </p>
            <div className="flex gap-4">
              <a
                href="https://www.compass.com/realestate/agent/marcus-skendarian/laguna-beach/ca/"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white text-[#004470] px-6 py-3 rounded-full font-bold hover:bg-blue-50 transition-colors"
              >
                Meet Marcus
              </a>
              <a
                href="/"
                className="border-2 border-white px-6 py-3 rounded-full font-bold hover:bg-white/10 transition-colors"
              >
                Browse Homes
              </a>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-[#1a1a2e] rounded-xl p-6 border border-white/10">
              <div className="text-4xl mb-4">🏞️</div>
              <h3 className="text-2xl font-bold text-white mb-2">Oceanfront Living</h3>
              <p className="text-white/60">
                Enjoy stunning ocean views, pristine beaches, and the California coastal lifestyle.
              </p>
            </div>
            <div className="bg-[#1a1a2e] rounded-xl p-6 border border-white/10">
              <div className="text-4xl mb-4">🏝️</div>
              <h3 className="text-2xl font-bold text-white mb-2">Palm Trees & Sunsets</h3>
              <p className="text-white/60">
                Experience the iconic California sunsets and palm-lined streets of Laguna Beach.
              </p>
            </div>
            <div className="bg-[#1a1a2e] rounded-xl p-6 border border-white/10">
              <div className="text-4xl mb-4">🏆</div>
              <h3 className="text-2xl font-bold text-white mb-2">Award-Winning Schools</h3>
              <p className="text-white/60">
                Top-rated school districts serving families from kindergarten through college.
              </p>
            </div>
            <div className="bg-[#1a1a2e] rounded-xl p-6 border border-white/10">
              <div className="text-4xl mb-4">🎨</div>
              <h3 className="text-2xl font-bold text-white mb-2">Arts & Culture</h3>
              <p className="text-white/60">
                Home to the internationally renowned Festival of Arts and Pageant of the Masters.
              </p>
            </div>
          </div>
        </div>
      </>
    ),
    events: (
      <>
        <h2 className="text-3xl font-black text-white mb-4">What's Happening in Laguna Beach</h2>

        <div className="bg-[#1a1a2e] rounded-xl p-6 border border-white/10">
          <div className="flex items-start gap-4">
            <div className="bg-[#E63946] text-white px-3 py-1 rounded-lg text-sm font-bold">
              AUG
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-1">Laguna Beach Festival of Arts & Pageant of the Masters</h3>
              <p className="text-white/60 mb-2">
                The world's most famous live art reenactment. Each night, beautiful music, narration, and choreography bring classic paintings to life on an open-air stage.
              </p>
              <p className="text-white/50 text-sm">
                <strong>Date:</strong> August 1-17, 2026 • <strong>Location:</strong> Festival of Arts grounds
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1a2e] rounded-xl p-6 border border-white/10">
          <div className="flex items-start gap-4">
            <div className="bg-[#457B9D] text-white px-3 py-1 rounded-lg text-sm font-bold">
              OCT
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-1">Laguna Beach Wine & Culinary Festival</h3>
              <p className="text-white/60 mb-2">
                Sample outstanding wines from renowned wineries and enjoy gourmet cuisine prepared by celebrity chefs.
              </p>
              <p className="text-white/50 text-sm">
                <strong>Date:</strong> October 15-17, 2026 • <strong>Location:</strong> Montage Laguna Beach Resort
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1a2e] rounded-xl p-6 border border-white/10">
          <div className="flex items-start gap-4">
            <div className="bg-[#E63946] text-white px-3 py-1 rounded-lg text-sm font-bold">
              SEP
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-1">Pacific Marine Mammal Center Sunset Screening</h3>
              <p className="text-white/60 mb-2">
                Join the Pacific Marine Mammal Center for an evening screening of marine wildlife documentaries paired with sunset views.
              </p>
              <p className="text-white/50 text-sm">
                <strong>Date:</strong> September 20, 2026 • <strong>Location:</strong> Pacific Marine Mammal Center
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1a2e] rounded-xl p-6 border border-white/10">
          <div className="flex items-start gap-4">
            <div className="bg-[#457B9D] text-white px-3 py-1 rounded-lg text-sm font-bold">
              JUN
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-1">Summer Concert Series</h3>
              <p className="text-white/60 mb-2">
                Live music in the heart of the Village every Saturday in June. Local bands bring soul, surf rock, and acoustic vibes to Laguna Beach.
              </p>
              <p className="text-white/50 text-sm">
                <strong>Date:</strong> Every Saturday in June • <strong>Location:</strong> Village Green
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1a2e] rounded-xl p-6 border border-white/10">
          <div className="flex items-start gap-4">
            <div className="bg-[#E63946] text-white px-3 py-1 rounded-lg text-sm font-bold">
              NOV
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-1">ArtWalk</h3>
              <p className="text-white/60 mb-2">
                Laguna Beach's vibrant annual festival celebrating local and international artists. Over 100 artists display their works along Heisler Park and the Festival of Arts grounds.
              </p>
              <p className="text-white/50 text-sm">
                <strong>Date:</strong> November 5-7, 2026 • <strong>Location:</strong> Heisler Park & Festival of Arts
              </p>
            </div>
          </div>
        </div>
      </>
    ),
    culture: (
      <>
        <h2 className="text-3xl font-black text-white mb-4">Culture & Lifestyle</h2>

        <div className="bg-[#1a1a2e] rounded-xl p-6 border border-white/10">
          <h3 className="text-2xl font-bold text-white mb-3">Laguna Beach Art Scene</h3>
          <p className="text-white/70 mb-4">
            Laguna Beach has been an artistic destination since the early 20th century. The town's rich artistic heritage draws creators, collectors, and art lovers from around the world.
          </p>
          <ul className="text-white/60 space-y-2">
            <li>• <strong>Festival of Arts:</strong> One of the oldest continuing arts festivals in the US</li>
            <li>• <strong>Pageant of the Masters:</strong> "Live Art - The Impossible Made Real"</li>
            <li>• <strong>ArtWalk:</strong> Annual celebration of visual arts</li>
            <li>• <strong>Various Galleries:</strong> Contemporary and classic works in every corner</li>
          </ul>
        </div>

        <div className="bg-[#1a1a2e] rounded-xl p-6 border border-white/10">
          <h3 className="text-2xl font-bold text-white mb-3">Coastal Recreation</h3>
          <p className="text-white/70 mb-4">
            Enjoy world-class outdoor activities in and around Laguna Beach:
          </p>
          <ul className="text-white/60 space-y-2">
            <li>• <strong>Surfing:</strong> Famous surf breaks including Lower Trestles</li>
            <li>• <strong>Swimming & Snorkeling:</strong> Clear waters perfect for ocean exploration</li>
            <li>• <strong>Hiking:</strong> Coastal trails with breathtaking vistas</li>
            <li>• <strong>Beach Volleyball:</strong> Courts at various beach locations</li>
          </ul>
        </div>

        <div className="bg-[#1a1a2e] rounded-xl p-6 border border-white/10">
          <h3 className="text-2xl font-bold text-white mb-3">Beach Community Life</h3>
          <p className="text-white/70 mb-4">
            The heart of Laguna Beach is its community. The Village offers:
          </p>
          <ul className="text-white/60 space-y-2">
            <li>• <strong>Fine Dining:</strong> Farm-to-table restaurants and oceanfront bistros</li>
            <li>• <strong>Shopping:</strong> Unique boutiques, art galleries, and artisan markets</li>
            <li>• <strong>Community Events:</strong> Farmers markets, concerts, and neighborhood gatherings</li>
            <li>• <strong>Award-Winning Parks:</strong> Heisler Park and Aliso Beach</li>
          </ul>
        </div>

        <div className="bg-[#1a1a2e] rounded-xl p-6 border border-white/10">
          <h3 className="text-2xl font-bold text-white mb-3">Education</h3>
          <p className="text-white/70 mb-4">
            Families will appreciate Laguna Beach's excellent educational opportunities:
          </p>
          <ul className="text-white/60 space-y-2">
            <li>• <strong>Laguna Beach Unified School District:</strong> Highly rated K-12 schools</li>
            <li>• <strong>Small Class Sizes:</strong> Personalized attention for students</li>
            <li>• <strong>Extracurriculars:</strong> Sports, arts, and academic programs</li>
          </ul>
        </div>
      </>
    )
  };

  return (
    <main className="min-h-screen bg-[#0f0f0f]">
      {/* Header */}
      <div className="bg-gradient-to-b from-black/80 to-transparent backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-black text-xl" style={{ backgroundColor: "#004470" }}>
                ✦
              </div>
              <div>
                <span className="text-white font-black text-xl">Marcus</span>
                <span className="text-white font-bold ml-1">Skendarian</span>
              </div>
            </div>
            <div className="flex gap-4">
              <a
                href="/"
                className="text-white/60 hover:text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Browse
              </a>
              <a
                href="/info"
                className="text-white/60 hover:text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                More Info
              </a>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-1 mt-6">
            {(["home", "events", "culture"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 rounded-full text-sm font-semibold transition-all ${
                  activeTab === tab
                    ? "bg-[#004470] text-white"
                    : "bg-white/10 text-white/60 hover:text-white"
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        {activeContent[activeTab]}
      </div>

      {/* Footer */}
      <footer className="mt-16 border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-sm" style={{ backgroundColor: "#004470" }}>
              ✦
            </div>
            <span className="text-white/60 text-sm">
              Laguna Beach, California Real Estate
            </span>
          </div>
          <p className="text-white/40 text-xs">
            © 2026 Marcus Skendarian. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}