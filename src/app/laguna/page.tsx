"use client";

import React, { useState } from "react";

export default function LagunaGuide() {
  const [selectedTab, setSelectedTab] = useState<"events" | "culture" | "living">("events");

  const eventsData = [
    {
      title: "Pageant of the Masters",
      date: "Summer (July)",
      desc: "The world-famous arts festival featuring live performances recreating great works of art.",
    },
    {
      title: "Laguna Beach Art Festival",
      date: "March (Spring)",
      desc: "One of Southern California's largest outdoor art festivals with 200+ artists.",
    },
    {
      title: "Downtown Laguna Beach Art Walk",
      date: "First Thursday of each month",
      desc: "Gallery hopping event featuring local artists and craftsmen showcasing their work.",
    },
    {
      title: "Sunset Festival",
      date: "Summer Sundays",
      desc: "Live music, food trucks, and community gathering at the Pacific Coast Highway promenade.",
    },
    {
      title: "International Surf Festival",
      date: "June",
      desc: "Professional and amateur surfing competitions along the city's famous beaches.",
    },
    {
      title: "Laguna Beach Farmers Market",
      date: "Wednesdays, 9am-1pm",
      desc: "Local produce, handmade goods, and a vibrant weekly community hub.",
    },
  ];

  const cultureData = [
    {
      title: "Art Scene",
      desc: "With over 30 galleries, Laguna Beach is one of the largest art districts on the West Coast.",
    },
    {
      title: "Bohemian Heritage",
      desc: "Founded by artists and Bohemian intellectuals, the city has always valued creative expression.",
    },
    {
      title: "Film History",
      desc: "Home to the Newport Beach Film Festival and the historic Orange County Performing Arts Center.",
    },
    {
      title: "Literary Community",
      desc: "Inspired countless writers and continues to host literary events and discussions.",
    },
  ];

  const livingData = [
    {
      title: "Beach Living",
      desc: "Walk to the beach in 5 minutes or less from most neighborhoods.",
    },
    {
      title: "Small Town Charm",
      desc: "A close-knit community with a strong sense of island and seaside culture.",
    },
    {
      title: "Water Access",
      desc: "Multiple marinas, kayaking, paddleboarding, and beach clubs throughout the city.",
    },
    {
      title: "Natural Beauty",
      desc: "Trails through Crystal Cove State Park and other nature preserves.",
    },
    {
      title: "Safe Community",
      desc: "Low crime rates and a strong sense of civic pride.",
    },
    {
      title: "Proximity to LA",
      desc: "Perfect blend of coastal tranquility and major city access.",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f0f0f] to-[#1a1a2e]">
      {/* Header */}
      <div className="relative h-80">
        <div className="absolute inset-0 bg-gradient-to-r from-[#16162e] to-[#1a1a2e] z-10" />
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1600')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-transparent to-transparent" />
        <div className="absolute bottom-8 left-8 z-20">
          <h1 className="text-white text-4xl font-black tracking-wide">Laguna Beach Guide</h1>
          <p className="text-white/70 text-lg mt-2">Discover the lifestyle, events, and culture</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="sticky top-0 z-30 bg-black/80 backdrop-blur-md border-b border-white/10">
        <div className="flex justify-center">
          {(['events', 'culture', 'living'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedTab(tab)}
              className={`px-6 py-3 text-sm font-medium transition-all ${
                selectedTab === tab
                  ? "text-white border-b-2 border-[#E63946]"
                  : "text-white/50 hover:text-white/80"
              }`}
            >
              {tab === "events" && "Events"}
              {tab === "culture" && "Culture"}
              {tab === "living" && "Living Here"}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        {selectedTab === "events" && (
          <div className="space-y-6">
            {eventsData.map((event, idx) => (
              <div
                key={idx}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-white text-xl font-semibold">{event.title}</h3>
                  <span className="text-[#E63946] text-sm font-medium">{event.date}</span>
                </div>
                <p className="text-white/70">{event.desc}</p>
              </div>
            ))}
          </div>
        )}

        {selectedTab === "culture" && (
          <div className="space-y-6">
            {cultureData.map((item, idx) => (
              <div
                key={idx}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
              >
                <h3 className="text-white text-xl font-semibold mb-2">{item.title}</h3>
                <p className="text-white/70">{item.desc}</p>
              </div>
            ))}
          </div>
        )}

        {selectedTab === "living" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {livingData.map((item, idx) => (
              <div
                key={idx}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
              >
                <h3 className="text-white text-xl font-semibold mb-2">{item.title}</h3>
                <p className="text-white/70">{item.desc}</p>
              </div>
            ))}
          </div>
        )}

        {/* Marcus Skendarian Signature */}
        <div className="text-center mt-12 pt-8 border-t border-white/10">
          <p className="text-white/50 text-sm">
            Real estate guidance from <span className="text-[#E63946] font-semibold">Marcus Skendarian</span>
          </p>
          <p className="text-white/30 text-xs mt-2">
            Your trusted local resource for Laguna Beach real estate
          </p>
        </div>
      </div>
    </div>
  );
}