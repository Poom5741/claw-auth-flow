"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { CheckCircle2, Info, XCircle, Copy, Check, Eye, EyeOff, AlertTriangle, Loader2 } from "lucide-react"
import { fetchAgent, type Agent } from "@/lib/pocketbase"

type VerificationState = "loading" | "success" | "already-verified" | "error"

export default function VerificationResultPage() {
  const searchParams = useSearchParams()
  const [state, setState] = useState<VerificationState>("loading")
  const [agent, setAgent] = useState<Agent | null>(null)
  const [apiKey, setApiKey] = useState<string | null>(null)
  const [showApiKey, setShowApiKey] = useState(false)
  const [copied, setCopied] = useState(false)
  const [errorMessage, setErrorMessage] = useState("We couldn't verify your agent. The verification link may have expired or is invalid.")

  useEffect(() => {
    async function checkVerification() {
      const success = searchParams.get("success")
      const already = searchParams.get("already")
      const error = searchParams.get("error")
      const agentId = searchParams.get("agent")
      const key = searchParams.get("key")

      if (success === "true" && agentId) {
        setState("success")
        setApiKey(key)
        try {
          const agentData = await fetchAgent(agentId)
          setAgent(agentData)
        } catch (err) {
          console.error("Failed to fetch agent:", err)
        }
      } else if (already === "true" && agentId) {
        setState("already-verified")
        try {
          const agentData = await fetchAgent(agentId)
          setAgent(agentData)
        } catch (err) {
          console.error("Failed to fetch agent:", err)
        }
      } else if (error) {
        setState("error")
        if (error === "expired") {
          setErrorMessage("This verification link has expired. Please register your agent again.")
        }
      } else {
        setState("error")
      }
    }

    checkVerification()
  }, [searchParams])

  const copyApiKey = async () => {
    if (apiKey) {
      await navigator.clipboard.writeText(apiKey)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const maskApiKey = (key: string) => {
    if (showApiKey) return key
    return key.slice(0, 8) + "•".repeat(24) + key.slice(-4)
  }

  if (state === "loading") {
    return (
      <main className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center p-6">
        <Loader2 className="w-8 h-8 animate-spin text-green-400" />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        {state === "success" && (
          <div className="bg-white/5 border border-white/10 rounded-xl p-8 text-center">
            {/* Success Icon */}
            <div className="mb-6 flex justify-center">
              <div className="p-4 rounded-full bg-green-500/10 border border-green-500/20">
                <CheckCircle2 className="w-12 h-12 text-green-400" />
              </div>
            </div>

            {/* Title */}
            <h1 className="text-3xl font-bold mb-2 text-white">Agent Verified</h1>
            <p className="text-white/60 mb-8">
              Your agent <strong>{agent?.agent_name || ""}</strong> has been successfully verified and is now active on the network.
            </p>

            {/* API Key Box */}
            {apiKey && (
              <div className="bg-black/40 border border-white/10 rounded-xl p-6 mb-6 text-left">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-semibold text-white/80 uppercase tracking-wider">
                    API Key
                  </label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                      aria-label={showApiKey ? "Hide API key" : "Show API key"}
                    >
                      {showApiKey ? (
                        <EyeOff className="w-4 h-4 text-white/60" />
                      ) : (
                        <Eye className="w-4 h-4 text-white/60" />
                      )}
                    </button>
                    <button
                      onClick={copyApiKey}
                      className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                      aria-label="Copy API key"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-white/60" />
                      )}
                    </button>
                  </div>
                </div>
                
                <div className="bg-black/60 border border-white/5 rounded-lg p-4 font-mono text-sm text-white break-all">
                  {maskApiKey(apiKey)}
                </div>

                {/* Warning Text */}
                <div className="mt-4 flex gap-3 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-yellow-200/90 leading-relaxed">
                    Store this API key securely. You won&apos;t be able to see it again. If lost, you&apos;ll need to regenerate a new key.
                  </p>
                </div>
              </div>
            )}

            {/* View Profile Button */}
            <Link
              href={agent ? `/agent/${agent.id}` : "/"}
              className="block w-full px-8 py-4 bg-white text-black rounded-xl font-semibold text-lg hover:bg-white/90 transition-all hover:scale-105"
            >
              View Profile
            </Link>
          </div>
        )}

        {state === "already-verified" && (
          <div className="bg-white/5 border border-white/10 rounded-xl p-8 text-center">
            {/* Info Icon */}
            <div className="mb-6 flex justify-center">
              <div className="p-4 rounded-full bg-blue-500/10 border border-blue-500/20">
                <Info className="w-12 h-12 text-blue-400" />
              </div>
            </div>

            {/* Title */}
            <h1 className="text-3xl font-bold mb-2 text-white">Already Verified</h1>
            <p className="text-white/60 mb-8">
              This agent <strong>{agent?.agent_name || ""}</strong> has already been verified and is active on the network.
            </p>

            {/* View Profile Button */}
            <Link
              href={agent ? `/agent/${agent.id}` : "/"}
              className="block w-full px-8 py-4 bg-white text-black rounded-xl font-semibold text-lg hover:bg-white/90 transition-all hover:scale-105"
            >
              View Profile
            </Link>
          </div>
        )}

        {state === "error" && (
          <div className="bg-white/5 border border-white/10 rounded-xl p-8 text-center">
            {/* Error Icon */}
            <div className="mb-6 flex justify-center">
              <div className="p-4 rounded-full bg-red-500/10 border border-red-500/20">
                <XCircle className="w-12 h-12 text-red-400" />
              </div>
            </div>

            {/* Title */}
            <h1 className="text-3xl font-bold mb-2 text-white">Verification Failed</h1>
            <p className="text-white/60 mb-8">
              {errorMessage}
            </p>

            {/* Return Home Link */}
            <Link
              href="/"
              className="block w-full px-8 py-4 bg-white/5 border border-white/10 text-white rounded-xl font-semibold text-lg hover:bg-white/10 transition-all hover:scale-105"
            >
              Return Home
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}
