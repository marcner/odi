import { withPayload } from '@payloadcms/next/withPayload'

const nextConfig = {
  // This is the crucial part
  experimental: {
    serverComponentsExternalPackages: ['@payloadcms/db-postgres', 'drizzle-kit'],
  },
}

export default withPayload(nextConfig)