"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Camera, Check, Copy, Edit2, Plus, Trash2, Upload, X } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { calculateSplit, getNextColor, incrementMonthlyCount, getMonthlyCount, saveSplit, type LineItem, type Person } from "@/lib/store";

type Phase = "capture" | "scanning" | "review" | "people" | "assign" | "summary" | "paywall";

let nextItemId = 1;
function makeId() { return `item-${nextItemId++}-${Date.now()}`; }

export default function SplitPage() {
  const [phase, setPhase] = useState<Phase>("capture");
  const [image, setImage] = useState<string | null>(null);
  const [restaurant, setRestaurant] = useState("");
  const [items, setItems] = useState<LineItem[]>([]);
  const [tax, setTax] = useState(0);
  const [tip, setTip] = useState(0);
  const [tipPct, setTipPct] = useState<number | null>(20);
  const [people, setPeople] = useState<Person[]>([]);
  const [newPersonName, setNewPersonName] = useState("");
  const [perPerson, setPerPerson] = useState<Record<string, { items: { name: string; amount: number }[]; subtotal: number; taxShare: number; tipShare: number; total: number }>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const subtotal = items.reduce((a, b) => a + b.totalPrice, 0);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setImage(ev.target?.result as string); scanReceipt(ev.target?.result as string); };
    reader.readAsDataURL(file);
  };

  const scanReceipt = async (img: string) => {
    setPhase("scanning");
    try {
      const res = await fetch("/api/scan-receipt", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: img }),
      });
      const data = await res.json();
      if (data.items?.length > 0) {
        setItems(data.items.map((i: { name: string; quantity: number; unit_price: number; total_price: number }) => ({
          id: makeId(), name: i.name, quantity: i.quantity, unitPrice: i.unit_price, totalPrice: i.total_price, assignedTo: [],
        })));
        setTax(data.tax || 0);
        setRestaurant(data.restaurant_name || "");
        setPhase("review");
      } else {
        setPhase("review");
        setItems([{ id: makeId(), name: "Item 1", quantity: 1, unitPrice: 0, totalPrice: 0, assignedTo: [] }]);
      }
    } catch { setPhase("capture"); }
  };

  const manualEntry = () => {
    setItems([{ id: makeId(), name: "", quantity: 1, unitPrice: 0, totalPrice: 0, assignedTo: [] }]);
    setPhase("review");
  };

  const addItem = () => { setItems([...items, { id: makeId(), name: "", quantity: 1, unitPrice: 0, totalPrice: 0, assignedTo: [] }]); };
  const removeItem = (id: string) => { setItems(items.filter((i) => i.id !== id)); };
  const updateItem = (id: string, field: string, value: string | number) => {
    setItems(items.map((i) => i.id === id ? { ...i, [field]: value, totalPrice: field === "unitPrice" ? (Number(value) * i.quantity) : field === "quantity" ? (i.unitPrice * Number(value)) : i.totalPrice } : i));
  };

  const setTipPercent = (pct: number) => { setTipPct(pct); setTip(Math.round(subtotal * pct / 100 * 100) / 100); };

  const addPerson = () => {
    if (!newPersonName.trim()) return;
    setPeople([...people, { id: `p-${Date.now()}`, name: newPersonName.trim(), color: getNextColor(people) }]);
    setNewPersonName("");
  };

  const toggleAssignment = (itemId: string, personId: string) => {
    setItems(items.map((i) => {
      if (i.id !== itemId) return i;
      const assigned = i.assignedTo.includes(personId) ? i.assignedTo.filter((p) => p !== personId) : [...i.assignedTo, personId];
      return { ...i, assignedTo: assigned };
    }));
  };

  const splitEvenly = () => {
    const allIds = people.map((p) => p.id);
    setItems(items.map((i) => ({ ...i, assignedTo: allIds })));
  };

  const finalizeSplit = () => {
    if (getMonthlyCount() >= 5) { setPhase("paywall"); return; }
    const result = calculateSplit(items, people, tax, tip);
    setPerPerson(result);
    incrementMonthlyCount();
    saveSplit({ id: `split-${Date.now()}`, date: new Date().toISOString(), restaurant, items, people, subtotal, tax, tip, total: subtotal + tax + tip, perPerson: result });
    setPhase("summary");
  };

  const copyAmount = (pid: string) => {
    const p = people.find((pp) => pp.id === pid);
    const share = perPerson[pid];
    if (!p || !share) return;
    navigator.clipboard.writeText(`Hey ${p.name}! Your share${restaurant ? ` from ${restaurant}` : ""} is $${share.total.toFixed(2)}. No rush! 🍕`);
    setCopiedId(pid);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      <div className="flex items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-2 text-muted hover:text-white transition-colors text-sm"><ArrowLeft size={16} /> Back</Link>
        <span className="text-xs text-muted">{5 - getMonthlyCount()} splits left this month</span>
      </div>

      <div className="max-w-lg mx-auto px-4 pb-20">
        <AnimatePresence mode="wait">
          {/* CAPTURE */}
          {phase === "capture" && (
            <motion.div key="capture" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="mt-8 space-y-4">
              <div className="text-center mb-8">
                <h1 className="text-2xl font-black mb-1">Capture the Bill</h1>
                <p className="text-muted text-sm">Photo, upload, or enter manually.</p>
              </div>

              <button onClick={() => fileRef.current?.click()} className="w-full glass rounded-2xl p-10 flex flex-col items-center gap-4 hover:border-[#10B98130] transition-all group">
                <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(16,185,129,0.1)" }}>
                  <Camera size={28} style={{ color: "#10B981" }} className="group-hover:scale-110 transition-transform" />
                </div>
                <p className="text-sm font-medium">Photo or Upload Receipt</p>
                <p className="text-xs text-muted">AI reads every line item instantly</p>
              </button>

              <button onClick={manualEntry} className="w-full glass rounded-xl py-4 text-sm font-medium text-muted hover:text-white hover:border-[#10B98130] transition-all">
                No receipt? Enter items manually
              </button>

              <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </motion.div>
          )}

          {/* SCANNING */}
          {phase === "scanning" && (
            <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center min-h-[50vh] gap-6">
              <div className="relative w-48 h-64 rounded-xl overflow-hidden border border-border">
                {image && <img src={image} alt="Receipt" className="w-full h-full object-cover opacity-50" />}
                <div className="absolute left-0 right-0 h-0.5 bg-[#10B981] scan-line" style={{ boxShadow: "0 0 20px #10B981" }} />
              </div>
              <p className="text-sm text-muted">Scanning receipt...</p>
            </motion.div>
          )}

          {/* REVIEW */}
          {phase === "review" && (
            <motion.div key="review" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="mt-4 space-y-4">
              <div className="text-center mb-4">
                <h1 className="text-xl font-black mb-1">Review Items</h1>
                {restaurant && <p className="text-sm text-muted">{restaurant}</p>}
              </div>

              <div className="space-y-2">
                {items.map((item) => (
                  <div key={item.id} className="glass rounded-xl p-3 flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <input value={item.name} onChange={(e) => updateItem(item.id, "name", e.target.value)} placeholder="Item name"
                        className="w-full bg-transparent text-sm font-medium focus:outline-none placeholder:text-muted/50" />
                    </div>
                    <input value={item.totalPrice || ""} onChange={(e) => updateItem(item.id, "totalPrice", parseFloat(e.target.value) || 0)} placeholder="0.00" type="number" step="0.01"
                      className="w-20 bg-[#111] rounded-lg px-2 py-1 text-sm text-right tabular focus:outline-none focus:ring-1 focus:ring-[#10B981]" />
                    <button onClick={() => removeItem(item.id)} className="text-muted hover:text-red-400"><Trash2 size={14} /></button>
                  </div>
                ))}
              </div>

              <button onClick={addItem} className="w-full py-2 rounded-lg border border-dashed border-border text-sm text-muted hover:text-white hover:border-[#10B98140] transition-all flex items-center justify-center gap-2">
                <Plus size={14} /> Add Item
              </button>

              {/* Tax & Tip */}
              <div className="glass rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted">Subtotal</span>
                  <span className="text-sm font-bold tabular">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted">Tax</span>
                  <input value={tax || ""} onChange={(e) => setTax(parseFloat(e.target.value) || 0)} type="number" step="0.01" placeholder="0.00"
                    className="w-20 bg-[#111] rounded-lg px-2 py-1 text-sm text-right tabular focus:outline-none focus:ring-1 focus:ring-[#10B981]" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted">Tip</span>
                    <span className="text-sm font-bold tabular" style={{ color: "#10B981" }}>${tip.toFixed(2)}</span>
                  </div>
                  <div className="flex gap-2">
                    {[15, 18, 20, 25].map((pct) => (
                      <button key={pct} onClick={() => setTipPercent(pct)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${tipPct === pct ? "green-gradient text-white" : "bg-[#111] text-muted hover:text-white"}`}>
                        {pct}%
                      </button>
                    ))}
                    <input value={tip || ""} onChange={(e) => { setTip(parseFloat(e.target.value) || 0); setTipPct(null); }} type="number" step="0.01" placeholder="Custom"
                      className="w-16 bg-[#111] rounded-lg px-2 py-1.5 text-xs text-right tabular focus:outline-none focus:ring-1 focus:ring-[#10B981]" />
                  </div>
                  {tipPct === 0 || (tip === 0 && items.length > 0 && subtotal > 0) ? <p className="text-xs text-muted mt-1 italic">No tip? Bold move. We don&apos;t judge. 🫡</p> : null}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <span className="font-bold">Total</span>
                  <span className="font-black text-lg tabular" style={{ color: "#10B981" }}>${(subtotal + tax + tip).toFixed(2)}</span>
                </div>
              </div>

              <button onClick={() => setPhase("people")} disabled={items.length === 0 || subtotal === 0}
                className="w-full py-3.5 rounded-xl green-gradient text-white font-bold text-lg hover:opacity-90 transition-all disabled:opacity-30">
                Looks Good!
              </button>
            </motion.div>
          )}

          {/* PEOPLE */}
          {phase === "people" && (
            <motion.div key="people" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="mt-4 space-y-6">
              <div className="text-center">
                <h1 className="text-xl font-black mb-1">Who&apos;s Splitting?</h1>
                <p className="text-muted text-sm">Add everyone at the table.</p>
              </div>

              <div className="flex gap-2">
                <input value={newPersonName} onChange={(e) => setNewPersonName(e.target.value)} placeholder="Name" onKeyDown={(e) => e.key === "Enter" && addPerson()}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-surface border border-border text-sm focus:outline-none focus:border-[#10B981] transition-colors" />
                <button onClick={addPerson} className="px-4 py-2.5 rounded-xl green-gradient text-white font-bold hover:opacity-90 transition-all"><Plus size={18} /></button>
              </div>

              <div className="flex flex-wrap gap-2">
                {[2, 3, 4].map((n) => (
                  <button key={n} onClick={() => {
                    const names = ["You", "Friend 1", "Friend 2", "Friend 3"].slice(0, n);
                    setPeople(names.map((name, i) => ({ id: `p-${i}`, name, color: ["#3B82F6", "#EF4444", "#F59E0B", "#8B5CF6"][i] })));
                  }} className="px-3 py-1.5 rounded-lg glass text-xs font-medium text-muted hover:text-white transition-all">
                    Group of {n}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                {people.map((p) => (
                  <div key={p.id} className="glass rounded-xl px-4 py-3 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ backgroundColor: p.color }}>
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="flex-1 font-medium text-sm">{p.name}</span>
                    <button onClick={() => setPeople(people.filter((pp) => pp.id !== p.id))} className="text-muted hover:text-red-400"><X size={14} /></button>
                  </div>
                ))}
              </div>

              <button onClick={() => setPhase("assign")} disabled={people.length < 2}
                className="w-full py-3.5 rounded-xl green-gradient text-white font-bold text-lg hover:opacity-90 transition-all disabled:opacity-30">
                Assign Items
              </button>
              <button onClick={() => setPhase("review")} className="w-full py-2 text-sm text-muted hover:text-white transition-colors">← Back to Items</button>
            </motion.div>
          )}

          {/* ASSIGN */}
          {phase === "assign" && (
            <motion.div key="assign" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="mt-4 space-y-4">
              <div className="text-center mb-2">
                <h1 className="text-xl font-black mb-1">Assign Items</h1>
                <p className="text-muted text-sm">Tap a person to add them to an item.</p>
              </div>

              <button onClick={splitEvenly} className="w-full py-2 rounded-lg glass text-sm font-medium text-muted hover:text-white transition-all">
                Split Everything Equally
              </button>

              {/* People bar */}
              <div className="flex gap-2 overflow-x-auto pb-2">
                {people.map((p) => (
                  <div key={p.id} className="flex flex-col items-center gap-1 flex-shrink-0">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ backgroundColor: p.color }}>
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-[10px] text-muted">{p.name}</span>
                    <span className="text-[10px] font-bold tabular" style={{ color: "#10B981" }}>
                      ${(calculateSplit(items, people, tax, tip)[p.id]?.total || 0).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                {items.map((item) => (
                  <div key={item.id} className="glass rounded-xl p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium truncate flex-1">{item.name || "Item"}</span>
                      <span className="text-sm font-bold tabular">${item.totalPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex gap-1.5">
                      {people.map((p) => (
                        <button key={p.id} onClick={() => toggleAssignment(item.id, p.id)}
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                            item.assignedTo.includes(p.id) ? "text-white ring-2 ring-white/30 scale-105" : "opacity-30 hover:opacity-60"
                          }`} style={{ backgroundColor: p.color }}>
                          {item.assignedTo.includes(p.id) ? <Check size={12} /> : p.name.charAt(0).toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="glass rounded-xl p-3 text-xs text-muted text-center">
                Tax (${tax.toFixed(2)}) + Tip (${tip.toFixed(2)}) split proportionally
              </div>

              <button onClick={finalizeSplit} className="w-full py-3.5 rounded-xl green-gradient text-white font-bold text-lg hover:opacity-90 transition-all">
                Calculate Split
              </button>
              <button onClick={() => setPhase("people")} className="w-full py-2 text-sm text-muted hover:text-white transition-colors">← Back</button>
            </motion.div>
          )}

          {/* SUMMARY */}
          {phase === "summary" && (
            <motion.div key="summary" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-4">
              <div className="text-center mb-4">
                <h1 className="text-xl font-black mb-1">Split Summary</h1>
                {restaurant && <p className="text-sm text-muted">{restaurant}</p>}
                <p className="text-2xl font-black tabular mt-2" style={{ color: "#10B981" }}>${(subtotal + tax + tip).toFixed(2)}</p>
              </div>

              <div className="space-y-3">
                {people.map((p) => {
                  const share = perPerson[p.id];
                  if (!share) return null;
                  const isZero = share.total === 0;
                  return (
                    <motion.div key={p.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                      className="glass rounded-xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white" style={{ backgroundColor: p.color }}>
                            {p.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-bold">{p.name}</span>
                        </div>
                        <span className="text-xl font-black tabular" style={{ color: "#10B981" }}>${share.total.toFixed(2)}</span>
                      </div>

                      {isZero && <p className="text-xs text-muted italic mb-2">Either you&apos;re the designated driver or you just sat there watching everyone eat. Either way, respect. 🫡</p>}

                      {!isZero && (
                        <div className="space-y-1 mb-3">
                          {share.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-xs text-muted">
                              <span>{item.name}</span><span className="tabular">${item.amount.toFixed(2)}</span>
                            </div>
                          ))}
                          <div className="flex justify-between text-xs text-muted"><span>Tax</span><span className="tabular">${share.taxShare.toFixed(2)}</span></div>
                          <div className="flex justify-between text-xs text-muted"><span>Tip</span><span className="tabular">${share.tipShare.toFixed(2)}</span></div>
                        </div>
                      )}

                      <button onClick={() => copyAmount(p.id)} className="w-full py-2 rounded-lg bg-[#111] text-xs font-medium text-muted hover:text-white transition-all flex items-center justify-center gap-1.5">
                        {copiedId === p.id ? <><Check size={12} /> Copied!</> : <><Copy size={12} /> Send Reminder</>}
                      </button>
                    </motion.div>
                  );
                })}
              </div>

              <button onClick={() => { setPhase("capture"); setItems([]); setPeople([]); setTax(0); setTip(0); setImage(null); setRestaurant(""); }}
                className="w-full py-3 rounded-xl green-gradient text-white font-bold hover:opacity-90 transition-all">
                New Split
              </button>
            </motion.div>
          )}

          {/* PAYWALL */}
          {phase === "paywall" && (
            <motion.div key="paywall" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-6">
              <span className="text-5xl">💸</span>
              <h2 className="text-2xl font-black">Monthly limit reached</h2>
              <p className="text-muted max-w-xs">You&apos;ve used your 5 free splits this month.</p>
              <div className="glass rounded-xl p-6 w-full max-w-xs">
                <p className="font-bold mb-1">Go Pro — $1.99/month</p>
                <p className="text-sm text-muted mb-4">Unlimited splits + groups + history</p>
                <button className="w-full py-2.5 rounded-lg green-gradient text-white font-bold text-sm opacity-60 cursor-not-allowed">Coming Soon</button>
              </div>
              <Link href="/" className="text-sm text-muted hover:text-white transition-colors">← Back Home</Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
