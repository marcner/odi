// apps/backend/build.ts
import { execSync } from 'child_process'
import path from 'path'
import './src/env' // Reuse your env loader to ensure secrets are present

console.log('🛠️ Starting Paideia-style Build...')

try {
  // 1. Tell Payload exactly where its config is
  process.env.PAYLOAD_CONFIG_PATH = path.resolve(__dirname, 'payload.config.ts')

  // 2. Run the Next.js build (which Payload uses for the Admin panel)
  // We use execSync to wait for completion
  console.log('📦 Compiling Admin UI...')
  execSync('bunx next build', { stdio: 'inherit' })

  console.log('✅ Build Complete!')
} catch (error) {
  console.error('❌ Build Failed:', error)
  process.exit(1)
}
