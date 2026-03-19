"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Receipt } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getHistory, type SplitResult } from "@/lib/store";

export default function HistoryPage() {
  const [history, setHistory] = useState<SplitResult[]>([]);
  useEffect(() => { setHistory(getHistory()); }, []);

  const totalSplit = history.reduce((a, b) => a + b.total, 0);

  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      <div className="max-w-lg mx-auto px-4 py-6">
        <Link href="/" className="flex items-center gap-2 text-muted hover:text-white transition-colors text-sm mb-6"><ArrowLeft size={16} /> Back</Link>
        <h1 className="text-2xl font-black mb-6">Split History</h1>

        {history.length > 0 && (
          <div className="glass rounded-xl p-4 mb-6 text-center">
            <p className="text-xs text-muted uppercase tracking-wider mb-1">Total Split</p>
            <p className="text-2xl font-black tabular" style={{ color: "#10B981" }}>${totalSplit.toFixed(2)}</p>
            <p className="text-xs text-muted mt-1">across {history.length} bill{history.length !== 1 ? "s" : ""}</p>
          </div>
        )}

        {history.length === 0 ? (
          <div className="text-center py-20">
            <Receipt size={32} className="text-muted mx-auto mb-3" />
            <p className="text-muted">No splits yet.</p>
            <Link href="/split" className="text-sm mt-2 inline-block" style={{ color: "#10B981" }}>Split your first bill →</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((split, i) => (
              <motion.div key={split.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                className="glass rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-bold text-sm">{split.restaurant || "Bill Split"}</p>
                    <p className="text-xs text-muted">{new Date(split.date).toLocaleDateString()} · {split.people.length} people</p>
                  </div>
                  <span className="font-black tabular" style={{ color: "#10B981" }}>${split.total.toFixed(2)}</span>
                </div>
                <div className="flex gap-1.5 mt-2">
                  {split.people.map((p) => (
                    <div key={p.id} className="flex items-center gap-1">
                      <div className="w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold text-white" style={{ backgroundColor: p.color }}>
                        {p.name.charAt(0)}
                      </div>
                      <span className="text-[10px] text-muted tabular">${split.perPerson[p.id]?.total.toFixed(2) || "0.00"}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
