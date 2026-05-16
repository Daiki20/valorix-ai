"use client";

import { useState } from "react";
import Header from "@/components/landing/Header";
import Hero from "@/components/landing/Hero";
import MatchSelector from "@/components/landing/MatchSelector";
import MatchAnalysisCard from "@/components/landing/MatchAnalysisCard";
import HowItWorks from "@/components/landing/HowItWorks";

export default function HomePage() {
  const [selectedMatchId, setSelectedMatchId] = useState(null);

  return (
    <div className="min-h-screen bg-[#f3f3f5] text-[#23242a]">
      <Header />

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-14 lg:grid-cols-[1.05fr_1.2fr] lg:px-10 lg:py-20">
        <Hero />
        <MatchAnalysisCard matchId={selectedMatchId} />
      </main>

      <MatchSelector
        selectedMatchId={selectedMatchId}
        onSelect={setSelectedMatchId}
      />

      <HowItWorks />
    </div>
  );
}