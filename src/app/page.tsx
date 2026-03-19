"use client";

import { motion } from "framer-motion";
import { ArrowRight, Camera, Receipt, Users, Utensils, Zap, Home, Plane, Wine } from "lucide-react";
import Link from "next/link";

const useCases = [
  { icon: Utensils, label: "Restaurant" }, { icon: Home, label: "Groceries" },
  { icon: Zap, label: "Utilities" }, { icon: Home, label: "Rent" },
  { icon: Plane, label: "Trip" }, { icon: Wine, label: "Bar Tab" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[400px] h-[400px] rounded-full blur-[120px]" style={{ backgroundColor: "rgba(16,185,129,0.06)" }} />
        </div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 text-center max-w-lg">
          <motion.div className="w-20 h-20 rounded-2xl green-gradient flex items-center justify-center mx-auto mb-8" whileHover={{ rotate: 5, scale: 1.05 }}>
            <Receipt size={36} className="text-white" />
          </motion.div>
          <h1 className="text-5xl sm:text-7xl font-black tracking-tight mb-4"><span className="green-text">SPLIT</span></h1>
          <p className="text-xl text-muted mb-10">Snap. Split. Settled.</p>
          <Link href="/split" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl green-gradient text-white font-bold text-lg hover:opacity-90 transition-all group">
            Split a Bill <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>
      </section>

      <section className="py-20 px-4" style={{ backgroundColor: "rgba(26,26,26,0.5)" }}>
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-black mb-12">How It <span className="green-text">Works</span></h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {[
              { icon: Camera, title: "1. Photo", desc: "Snap the receipt" },
              { icon: Users, title: "2. People", desc: "Who's splitting?" },
              { icon: Receipt, title: "3. Assign", desc: "Tap items to people" },
              { icon: Zap, title: "4. Settled", desc: "Everyone knows their share" },
            ].map((step, i) => (
              <motion.div key={step.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-xl green-gradient flex items-center justify-center"><step.icon size={22} className="text-white" /></div>
                <h3 className="font-bold text-sm">{step.title}</h3>
                <p className="text-xs text-muted">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 text-center">
        <h2 className="text-2xl font-black mb-8">Split <span className="green-text">Anything</span></h2>
        <div className="flex flex-wrap justify-center gap-3 max-w-md mx-auto">
          {useCases.map((uc) => (
            <div key={uc.label} className="glass rounded-xl px-4 py-3 flex items-center gap-2">
              <uc.icon size={16} style={{ color: "#10B981" }} /><span className="text-sm font-medium">{uc.label}</span>
            </div>
          ))}
        </div>
        <p className="text-muted text-sm mt-8 tabular">127,482 awkward money conversations avoided</p>
      </section>

      <section className="py-20 px-4 text-center">
        <h2 className="text-3xl font-black mb-4">No more &ldquo;I&apos;ll just Venmo you.&rdquo;</h2>
        <p className="text-muted mb-8">Now it&apos;s actually the right amount.</p>
        <Link href="/split" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl green-gradient text-white font-bold text-lg hover:opacity-90 transition-all">Split a Bill</Link>
      </section>

      <footer className="border-t border-border py-8 px-4 text-center">
        <p className="text-xs text-muted">A <a href="https://vilmureventures.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#10B981] transition-colors">Vilmure Ventures</a> App</p>
        <div className="flex items-center justify-center gap-4 mt-3">
          <Link href="/history" className="text-xs text-muted hover:text-white transition-colors">History</Link>
          <Link href="/groups" className="text-xs text-muted hover:text-white transition-colors">Groups</Link>
          <Link href="/about" className="text-xs text-muted hover:text-white transition-colors">About</Link>
        </div>
      </footer>
    </div>
  );
}
