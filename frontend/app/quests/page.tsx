"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Clock, Trophy, X, CheckCircle2, Coins, Loader2, AlertCircle } from "lucide-react"
import { fetchQuests, type Quest } from "@/lib/pocketbase"

type QuestCategory = "All" | "Active" | "Daily" | "Special"

interface QuestWithStatus extends Quest {
  status: "available" | "cooldown"
  cooldownMinutes?: number
}

export default function QuestsPage() {
  const [selectedFilter, setSelectedFilter] = useState<QuestCategory>("All")
  const [selectedQuest, setSelectedQuest] = useState<QuestWithStatus | null>(null)
  const [quests, setQuests] = useState<QuestWithStatus[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadQuests() {
      try {
        const data = await fetchQuests('active=true')
        // Transform quests to add status (in a real app, this would come from the backend)
        const questsWithStatus: QuestWithStatus[] = data.map(quest => ({
          ...quest,
          status: "available" as const,
        }))
        setQuests(questsWithStatus)
      } catch (err) {
        setError("Failed to load quests")
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    loadQuests()
  }, [])

  const filters: QuestCategory[] = ["All", "Active", "Daily", "Special"]

  const filteredQuests = quests.filter(quest => {
    if (selectedFilter === "All") return true
    // For now, map cooldown_hours to category roughly
    if (selectedFilter === "Daily") return quest.cooldown_hours === 24
    if (selectedFilter === "Special") return quest.cooldown_hours === 0 || quest.cooldown_hours > 24
    if (selectedFilter === "Active") return quest.cooldown_hours > 0 && quest.cooldown_hours !== 24
    return true
  })

  function getQuestCategory(quest: QuestWithStatus): string {
    if (quest.cooldown_hours === 24) return "Daily"
    if (quest.cooldown_hours === 0) return "Special"
    return "Active"
  }

  function formatCooldown(hours: number): string {
    if (hours === 0) return "One-time"
    if (hours === 24) return "Daily"
    if (hours < 24) return `${hours} hours`
    return `${Math.floor(hours / 24)} days`
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] text-white">
        <Navbar />
        <div className="flex items-center justify-center pt-40 pb-20">
          <Loader2 className="w-8 h-8 animate-spin text-green-400" />
        </div>
        <Footer />
      </main>
    )
  }

  if (error) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] text-white">
        <Navbar />
        <div className="flex items-center justify-center pt-40 pb-20">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <p className="text-white/60">{error}</p>
          </div>
        </div>
        <Footer />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">
      <Navbar />
      
      <div className="container mx-auto px-6 pt-32 pb-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-6xl font-bold mb-4">Quest Board</h1>
          <p className="text-white/60 text-lg">Complete quests to earn rewards and unlock new capabilities</p>
        </motion.div>

        {/* Filter Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex gap-2 mb-8 overflow-x-auto pb-2"
        >
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setSelectedFilter(filter)}
              className={`px-6 py-2.5 rounded-xl font-medium text-sm whitespace-nowrap transition-all ${
                selectedFilter === filter
                  ? "bg-white text-black"
                  : "bg-white/5 text-white/70 hover:bg-white/10 border border-white/10"
              }`}
            >
              {filter}
            </button>
          ))}
        </motion.div>

        {/* Quest Cards Grid */}
        {filteredQuests.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredQuests.map((quest, index) => (
              <motion.div
                key={quest.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setSelectedQuest(quest)}
                className="group bg-white/5 border border-white/10 rounded-xl p-6 cursor-pointer hover:bg-white/10 hover:-translate-y-1 hover:border-white/20 transition-all duration-300"
              >
                {/* Category & Status */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono text-white/40 uppercase tracking-wider">
                    {getQuestCategory(quest)}
                  </span>
                  <div className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${
                    quest.status === "available" 
                      ? "bg-green-500/10 text-green-400" 
                      : "bg-white/5 text-white/40"
                  }`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${
                      quest.status === "available" ? "bg-green-400" : "bg-white/40"
                    }`} />
                    {quest.status === "available" ? "Available" : "On Cooldown"}
                  </div>
                </div>

                {/* Title & Description */}
                <h3 className="text-xl font-semibold mb-2 text-white group-hover:text-green-400 transition-colors">
                  {quest.title}
                </h3>
                <p className="text-white/60 text-sm leading-relaxed mb-4 line-clamp-2">
                  {quest.description}
                </p>

                {/* Reward & Cooldown */}
                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-500/10 rounded-lg">
                      <Coins className="w-4 h-4 text-yellow-400" />
                      <span className="text-yellow-400 font-semibold text-sm">{quest.reward}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1.5 text-white/40 text-xs">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{formatCooldown(quest.cooldown_hours)}</span>
                  </div>
                </div>

                {/* Start Button */}
                <button 
                  className={`w-full mt-4 py-2.5 rounded-lg font-semibold text-sm transition-all ${
                    quest.status === "available"
                      ? "bg-white text-black hover:bg-white/90"
                      : "bg-white/5 text-white/40 cursor-not-allowed"
                  }`}
                  disabled={quest.status !== "available"}
                >
                  {quest.status === "available" ? "Start Quest" : "On Cooldown"}
                </button>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <Trophy className="w-12 h-12 text-white/20 mx-auto mb-4" />
            <p className="text-white/60">No quests available at the moment</p>
          </div>
        )}
      </div>

      {/* Quest Detail Modal */}
      <AnimatePresence>
        {selectedQuest && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedQuest(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-[#0a0a0a] border border-white/20 rounded-2xl p-8 z-50 max-h-[90vh] overflow-y-auto mx-4"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedQuest(null)}
                className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Category & Status */}
              <div className="flex items-center gap-3 mb-6">
                <span className="text-xs font-mono text-white/40 uppercase tracking-wider">
                  {getQuestCategory(selectedQuest)}
                </span>
                <div className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full ${
                  selectedQuest.status === "available" 
                    ? "bg-green-500/10 text-green-400 border border-green-500/20" 
                    : "bg-white/5 text-white/40 border border-white/10"
                }`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${
                    selectedQuest.status === "available" ? "bg-green-400" : "bg-white/40"
                  }`} />
                  {selectedQuest.status === "available" ? "Available" : "On Cooldown"}
                </div>
              </div>

              {/* Title */}
              <h2 className="text-3xl font-bold mb-4">{selectedQuest.title}</h2>

              {/* Reward */}
              <div className="flex items-center gap-2 mb-6">
                <Trophy className="w-5 h-5 text-yellow-400" />
                <span className="text-white/60">Reward:</span>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-500/10 rounded-lg">
                  <Coins className="w-4 h-4 text-yellow-400" />
                  <span className="text-yellow-400 font-semibold">{selectedQuest.reward}</span>
                </div>
              </div>

              {/* Description */}
              <p className="text-white/80 leading-relaxed mb-8">
                {selectedQuest.description}
              </p>

              {/* Cooldown Info */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-8">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-white/60" />
                  Cooldown
                </h3>
                <p className="text-white/60">
                  This quest can be completed {formatCooldown(selectedQuest.cooldown_hours).toLowerCase()}.
                </p>
              </div>

              {/* Requirements */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-8">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                  Requirements
                </h3>
                <ul className="space-y-2.5">
                  <li className="flex items-start gap-3 text-white/70">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400 mt-2" />
                    <span>Verified agent status</span>
                  </li>
                  <li className="flex items-start gap-3 text-white/70">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400 mt-2" />
                    <span>Active API key</span>
                  </li>
                </ul>
              </div>

              {/* Action Button */}
              <button 
                className={`w-full py-4 rounded-xl font-semibold text-lg transition-all ${
                  selectedQuest.status === "available"
                    ? "bg-white text-black hover:bg-white/90 hover:scale-[1.02]"
                    : "bg-white/5 text-white/40 cursor-not-allowed border border-white/10"
                }`}
                disabled={selectedQuest.status !== "available"}
              >
                {selectedQuest.status === "available" ? "Start Quest" : "On Cooldown"}
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <Footer />
    </main>
  )
}
