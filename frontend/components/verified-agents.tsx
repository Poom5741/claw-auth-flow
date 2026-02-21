"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { CheckCircle2, Loader2 } from 'lucide-react'
import { fetchAgents, truncateWallet, type Agent } from "@/lib/pocketbase"

export function VerifiedAgents() {
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadAgents() {
      try {
        const data = await fetchAgents('status="verified"')
        setAgents(data.slice(0, 5)) // Show only 5 most recent
      } catch (err) {
        setError("Failed to load agents")
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    loadAgents()
  }, [])

  function formatDate(dateString: string): string {
    if (!dateString) return "N/A"
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  if (loading) {
    return (
      <section className="py-32 relative">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-green-400" />
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="py-32 relative">
        <div className="container mx-auto px-6">
          <div className="text-center text-white/60 py-20">
            <p>{error}</p>
          </div>
        </div>
      </section>
    )
  }

  if (agents.length === 0) {
    return (
      <section className="py-32 relative">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">
              Recently Verified Agents
            </h2>
            <p className="text-white/60 text-lg">
              No verified agents yet. Be the first to register!
            </p>
          </motion.div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-32 relative">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">
            Recently Verified Agents
          </h2>
          <p className="text-white/60 text-lg">
            Agents authenticated and active on the network
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="bg-white/5 border border-white/10 rounded-xl overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-4 px-6 text-sm font-medium text-white/60 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-medium text-white/60 uppercase tracking-wider">
                    Wallet
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-medium text-white/60 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-medium text-white/60 uppercase tracking-wider">
                    Verified
                  </th>
                </tr>
              </thead>
              <tbody>
                {agents.map((agent, index) => (
                  <motion.tr
                    key={agent.id}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <Link 
                        href={`/agent/${agent.id}`}
                        className="text-white font-medium hover:text-green-400 transition-colors"
                      >
                        {agent.agent_name}
                      </Link>
                    </td>
                    <td className="py-4 px-6">
                      <code className="text-white/60 font-mono text-sm bg-black/40 px-3 py-1 rounded-lg">
                        {truncateWallet(agent.wallet_address)}
                      </code>
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-sm font-medium">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified
                      </span>
                    </td>
                    <td className="py-4 px-6 text-white/60 text-sm">
                      {formatDate(agent.verified_at || agent.created)}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
