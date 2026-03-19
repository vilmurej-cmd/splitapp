"use client";

import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      <div className="max-w-lg mx-auto px-4 py-6">
        <Link href="/" className="flex items-center gap-2 text-muted hover:text-white transition-colors text-sm mb-8"><ArrowLeft size={16} /> Back</Link>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
          <div className="text-center">
            <span className="text-5xl mb-4 block">🧾</span>
            <h1 className="text-3xl font-black mb-2">SPLIT</h1>
            <p className="text-muted">Because &ldquo;I&apos;ll just Venmo you&rdquo; should actually be the right amount.</p>
          </div>
          <div className="glass rounded-2xl p-6 space-y-4">
            <p className="text-gray-300">Built by <a href="https://vilmureventures.com" target="_blank" rel="noopener noreferrer" className="font-medium" style={{ color: "#10B981" }}>Vilmure Ventures</a>.</p>
            <p className="text-gray-400">Built by two guys who got tired of doing math at restaurants. Photo the receipt, tap who had what, and let the AI handle the rest — including tax and tip, split fairly.</p>
            <p className="text-gray-500 text-sm italic">No receipt data is stored on our servers. Your questionable dining choices are your business.</p>
          </div>
          <div className="glass rounded-2xl p-6">
            <p className="text-sm text-muted mb-2">Built by</p>
            <p className="font-bold">Josh Vilmure</p>
            <p className="text-sm text-muted">Founder, Vilmure Ventures LLC</p>
            <p className="text-xs text-muted/50 mt-2">Stevensville, Michigan</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
