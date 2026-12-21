import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Next.js soll AGENTS.md nicht selbst umschreiben. Die Datei pflegt das Team.
  agentRules: false,
  experimental: { agentUpgrade: false },
}

export default nextConfig
