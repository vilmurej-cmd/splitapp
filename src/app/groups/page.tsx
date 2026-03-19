"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Plus, Users, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getGroups, getNextColor, saveGroups, type Group, type Person } from "@/lib/store";

export default function GroupsPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newMembers, setNewMembers] = useState<Person[]>([]);
  const [memberInput, setMemberInput] = useState("");

  useEffect(() => { setGroups(getGroups()); }, []);

  const addMember = () => {
    if (!memberInput.trim()) return;
    setNewMembers([...newMembers, { id: `m-${Date.now()}`, name: memberInput.trim(), color: getNextColor(newMembers) }]);
    setMemberInput("");
  };

  const createGroup = () => {
    if (!newName.trim() || newMembers.length < 2) return;
    const g: Group = { id: `g-${Date.now()}`, name: newName.trim(), members: newMembers };
    const updated = [...groups, g];
    setGroups(updated);
    saveGroups(updated);
    setShowCreate(false);
    setNewName("");
    setNewMembers([]);
  };

  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      <div className="max-w-lg mx-auto px-4 py-6">
        <Link href="/" className="flex items-center gap-2 text-muted hover:text-white transition-colors text-sm mb-6"><ArrowLeft size={16} /> Back</Link>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-black">Groups</h1>
          <button onClick={() => setShowCreate(true)} className="px-3 py-1.5 rounded-lg green-gradient text-white text-sm font-bold"><Plus size={14} className="inline mr-1" />New</button>
        </div>

        {showCreate && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-xl p-4 mb-6 space-y-3">
            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Group name (e.g., Roommates)"
              className="w-full px-3 py-2 rounded-lg bg-[#111] border border-border text-sm focus:outline-none focus:border-[#10B981]" />
            <div className="flex gap-2">
              <input value={memberInput} onChange={(e) => setMemberInput(e.target.value)} placeholder="Add member" onKeyDown={(e) => e.key === "Enter" && addMember()}
                className="flex-1 px-3 py-2 rounded-lg bg-[#111] border border-border text-sm focus:outline-none focus:border-[#10B981]" />
              <button onClick={addMember} className="px-3 rounded-lg green-gradient text-white font-bold"><Plus size={16} /></button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {newMembers.map((m) => (
                <span key={m.id} className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: `${m.color}20`, color: m.color }}>
                  {m.name} <button onClick={() => setNewMembers(newMembers.filter((mm) => mm.id !== m.id))}><X size={10} /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowCreate(false)} className="flex-1 py-2 rounded-lg glass text-sm text-muted">Cancel</button>
              <button onClick={createGroup} disabled={!newName.trim() || newMembers.length < 2} className="flex-1 py-2 rounded-lg green-gradient text-white text-sm font-bold disabled:opacity-30">Save Group</button>
            </div>
          </motion.div>
        )}

        {groups.length === 0 && !showCreate ? (
          <div className="text-center py-20">
            <Users size={32} className="text-muted mx-auto mb-3" />
            <p className="text-muted">No groups yet. Save your regular crews for quick splits.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {groups.map((g) => (
              <div key={g.id} className="glass rounded-xl p-4">
                <p className="font-bold text-sm mb-2">{g.name}</p>
                <div className="flex gap-1.5">
                  {g.members.map((m) => (
                    <div key={m.id} className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white" style={{ backgroundColor: m.color }} title={m.name}>
                      {m.name.charAt(0).toUpperCase()}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
