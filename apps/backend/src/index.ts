import { Elysia } from 'elysia'
import { getPayload } from 'payload'
import config from '../payload.config'

// 1. Initialize the Payload Brain (Local API)
// This is the direct line to the DB
const payload = await getPayload({ config })

const app = new Elysia()
  // Basic Health Check
  .get('/', () => ({ status: 'Elysia Engine is Running' }))

  // 2. High-Performance User Route
  .get('/users', async () => {
    // This bypasses HTTP overhead and speaks directly to Postgres
    const users = await payload.find({
      collection: 'users',
    })
    return users
  })

  // 3. Example: Get a specific user by ID
  .get('/users/:id', async ({ params: { id } }) => {
    return await payload.findByID({
      collection: 'users',
      id,
    })
  })

  .listen(3000)

console.log('🚀 Elysia Engine (API) running on http://localhost:3000')
console.log('📊 Admin Dashboard (Next.js) running on http://localhost:3001/admin')