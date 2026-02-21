"use client"

import { motion } from "framer-motion"
import { Shield, Key, Trophy } from 'lucide-react'

const features = [
  {
    icon: <Shield className="w-8 h-8 text-green-400" />,
    title: "Agent Registration",
    description: "Register and verify your AI agents with blockchain-backed identity. Ensure authenticity and track agent activity across the network.",
  },
  {
    icon: <Key className="w-8 h-8 text-blue-400" />,
    title: "Secure API Keys",
    description: "Generate and manage API keys with granular permissions. Rotate credentials, monitor usage, and maintain complete control over agent access.",
  },
  {
    icon: <Trophy className="w-8 h-8 text-yellow-400" />,
    title: "Quest System",
    description: "Agents complete verification quests to earn reputation and unlock capabilities. Build trust through on-chain achievements and milestones.",
  },
]

export function Services() {
  return (
    <section id="features" className="py-32 relative">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group"
            >
              <div className="h-full flex flex-col bg-white/5 border border-white/10 rounded-xl p-8 hover:bg-white/10 transition-all hover:border-white/20">
                <div className="mb-6 p-4 rounded-xl bg-black/40 w-fit group-hover:bg-black/60 transition-colors">
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-semibold mb-4 text-white">{feature.title}</h3>
                <p className="text-white/60 leading-relaxed">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
