"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { motion } from "framer-motion"
import { 
  ArrowLeft, 
  Copy, 
  CheckCircle2, 
  Clock, 
  Eye, 
  EyeOff,
  Trophy,
  Coins,
  Loader2
} from 'lucide-react'
import { 
  fetchAgent, 
  fetchQuestCompletions, 
  truncateWallet, 
  truncateHash,
  maskEmail,
  type Agent,
  type QuestCompletion 
} from "@/lib/pocketbase"

export default function AgentProfile() {
  const params = useParams()
  const agentId = params.id as string
  
  const [agent, setAgent] = useState<Agent | null>(null)
  const [completions, setCompletions] = useState<QuestCompletion[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const [copied, setCopied] = useState<string | null>(null)
  const [apiKeyRevealed, setApiKeyRevealed] = useState(false)

  useEffect(() => {
    async function loadData() {
      try {
        const [agentData, completionsData] = await Promise.all([
          fetchAgent(agentId),
          fetchQuestCompletions(agentId)
        ])
        setAgent(agentData)
        setCompletions(completionsData)
      } catch (err) {
        setError("Failed to load agent data")
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    if (agentId) {
      loadData()
    }
  }, [agentId])

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    setCopied(label)
    setTimeout(() => setCopied(null), 2000)
  }

  function formatDate(dateString: string): string {
    if (!dateString) return "N/A"
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  function formatDateTime(dateString: string): string {
    if (!dateString) return "N/A"
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  // Calculate stats
  const totalCompleted = completions.length
  const totalRewards = completions.reduce((sum, c) => {
    const reward = parseInt(c.expand?.quest_id?.reward || "0")
    return sum + (isNaN(reward) ? 0 : reward)
  }, 0)

  if (loading) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-green-400" />
      </main>
    )
  }

  if (error || !agent) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Agent Not Found</h1>
          <Link href="/" className="text-green-400 hover:underline">
            Return Home
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="container mx-auto px-6 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-12"
        >
          <div className="flex items-center gap-6">
            <Link 
              href="/"
              className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back</span>
            </Link>
            <div className="flex items-center gap-4">
              <h1 className="text-3xl md:text-4xl font-bold">{agent.agent_name}</h1>
              {agent.status === "verified" ? (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-sm font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  Verified
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-sm font-medium">
                  <Clock className="w-4 h-4" />
                  Pending
                </span>
              )}
            </div>
          </div>
        </motion.div>

        {/* Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/5 border border-white/10 rounded-xl p-8 mb-8"
        >
          <h2 className="text-xl font-semibold mb-6 text-white/80">Agent Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Agent ID */}
            <div>
              <label className="text-sm text-white/40 uppercase tracking-wider mb-2 block">
                Agent ID
              </label>
              <div className="flex items-center gap-3">
                <code className="flex-1 text-white font-mono text-sm bg-black/40 px-4 py-3 rounded-lg border border-white/10 truncate">
                  {agent.id}
                </code>
                <button
                  onClick={() => copyToClipboard(agent.id, 'id')}
                  className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors"
                  title="Copy Agent ID"
                >
                  {copied === 'id' ? (
                    <CheckCircle2 className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-white/60" />
                  )}
                </button>
              </div>
            </div>

            {/* Wallet */}
            <div>
              <label className="text-sm text-white/40 uppercase tracking-wider mb-2 block">
                Wallet Address
              </label>
              <div className="flex items-center gap-3">
                <code className="flex-1 text-white font-mono text-sm bg-black/40 px-4 py-3 rounded-lg border border-white/10">
                  {truncateWallet(agent.wallet_address)}
                </code>
                <button
                  onClick={() => copyToClipboard(agent.wallet_address, 'wallet')}
                  className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors"
                  title="Copy Wallet Address"
                >
                  {copied === 'wallet' ? (
                    <CheckCircle2 className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-white/60" />
                  )}
                </button>
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="text-sm text-white/40 uppercase tracking-wider mb-2 block">
                Email
              </label>
              <div className="text-white font-mono text-sm bg-black/40 px-4 py-3 rounded-lg border border-white/10">
                {maskEmail(agent.owner_email)}
              </div>
            </div>

            {/* Verified Date */}
            <div>
              <label className="text-sm text-white/40 uppercase tracking-wider mb-2 block">
                Verified Date
              </label>
              <div className="text-white text-sm bg-black/40 px-4 py-3 rounded-lg border border-white/10">
                {formatDate(agent.verified_at || agent.created)}
              </div>
            </div>

            {/* API Key - Only show if verified */}
            {agent.status === "verified" && (
              <div className="md:col-span-2">
                <label className="text-sm text-white/40 uppercase tracking-wider mb-2 block">
                  API Key
                </label>
                <div className="flex items-center gap-3">
                  <code className="flex-1 text-white font-mono text-sm bg-black/40 px-4 py-3 rounded-lg border border-white/10">
                    {apiKeyRevealed 
                      ? "Contact admin to retrieve your API key" 
                      : '••••••••••••••••••••••••••••••••••••••••'}
                  </code>
                  <button
                    onClick={() => setApiKeyRevealed(!apiKeyRevealed)}
                    className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors"
                    title={apiKeyRevealed ? "Hide API Key" : "Reveal API Key"}
                  >
                    {apiKeyRevealed ? (
                      <EyeOff className="w-4 h-4 text-white/60" />
                    ) : (
                      <Eye className="w-4 h-4 text-white/60" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-white/40 mt-2">
                  API keys are shown only once during verification. Contact support if you need a new key.
                </p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Quest Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-2xl font-bold mb-6">Quest Activity</h2>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-3 bg-blue-500/10 rounded-lg">
                  <Trophy className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-white/60">Total Completed</p>
                  <p className="text-3xl font-bold">{totalCompleted}</p>
                </div>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-3 bg-yellow-500/10 rounded-lg">
                  <Coins className="w-6 h-6 text-yellow-400" />
                </div>
                <div>
                  <p className="text-sm text-white/60">Total Rewards</p>
                  <p className="text-3xl font-bold">{totalRewards.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quest Table */}
          {completions.length > 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left py-4 px-6 text-sm font-medium text-white/60 uppercase tracking-wider">
                        Quest Name
                      </th>
                      <th className="text-left py-4 px-6 text-sm font-medium text-white/60 uppercase tracking-wider">
                        Completed At
                      </th>
                      <th className="text-left py-4 px-6 text-sm font-medium text-white/60 uppercase tracking-wider">
                        Proof Hash
                      </th>
                      <th className="py-4 px-6"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {completions.map((completion, index) => (
                      <tr
                        key={completion.id}
                        className="border-b border-white/5 hover:bg-white/5 transition-colors"
                      >
                        <td className="py-4 px-6 text-white font-medium">
                          {completion.expand?.quest_id?.title || "Unknown Quest"}
                        </td>
                        <td className="py-4 px-6 text-white/60 text-sm font-mono">
                          {formatDateTime(completion.completed_at)}
                        </td>
                        <td className="py-4 px-6">
                          <code className="text-white/60 font-mono text-sm bg-black/40 px-3 py-1 rounded-lg">
                            {truncateHash(completion.proof || "0x0")}
                          </code>
                        </td>
                        <td className="py-4 px-6">
                          <button
                            onClick={() => copyToClipboard(completion.proof || "", `hash-${index}`)}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                            title="Copy Proof Hash"
                          >
                            {copied === `hash-${index}` ? (
                              <CheckCircle2 className="w-4 h-4 text-green-400" />
                            ) : (
                              <Copy className="w-4 h-4 text-white/40" />
                            )}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-white/5 border border-white/10 rounded-xl p-12 text-center">
              <Trophy className="w-12 h-12 text-white/20 mx-auto mb-4" />
              <p className="text-white/60">No quests completed yet</p>
              <Link 
                href="/quests"
                className="inline-block mt-4 text-green-400 hover:underline"
              >
                Browse available quests
              </Link>
            </div>
          )}
        </motion.div>
      </div>
    </main>
  )
}
