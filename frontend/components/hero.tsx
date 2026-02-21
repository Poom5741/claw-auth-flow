"use client"

import { motion } from "framer-motion"
import { BookOpen, Shield } from 'lucide-react'

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }} />
      </div>

      <div className="container mx-auto px-6 relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8">
            <Shield className="w-4 h-4 text-green-400" />
            <span className="text-xs font-medium text-white/80 uppercase tracking-wider font-mono">
              Secure Authentication Layer
            </span>
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-8 text-white"
        >
          Authenticate Your
          <br />
          <span className="text-gradient">AI Agent</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
          className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-12 leading-relaxed"
        >
          Secure, verifiable authentication for autonomous agents. Register, verify, and manage your AI agents with enterprise-grade security.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button className="group relative px-8 py-4 bg-white text-black rounded-xl font-semibold text-lg overflow-hidden transition-all hover:scale-105 shadow-lg shadow-white/10">
            <span className="relative z-10 flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Register Agent
            </span>
          </button>
          <button className="px-8 py-4 bg-white/5 border border-white/10 rounded-xl font-semibold text-lg text-white hover:bg-white/10 transition-all hover:scale-105 flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Documentation
          </button>
        </motion.div>
      </div>
    </section>
  )
}
