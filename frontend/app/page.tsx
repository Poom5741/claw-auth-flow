import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
import { Services } from "@/components/services"
import { VerifiedAgents } from "@/components/verified-agents"
import { Footer } from "@/components/footer"

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white selection:bg-green-500/30">
      <Navbar />
      <Hero />
      <Services />
      <VerifiedAgents />
      <Footer />
    </main>
  )
}
