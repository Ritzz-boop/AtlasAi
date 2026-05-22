import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import mongoose from 'mongoose'
import dns from 'dns'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.join(__dirname, '..', '.env') })

dns.setServers(['8.8.8.8', '1.1.1.1'])

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI)
  const { cleanupLegacyClerkSchema } = await import('./cleanupLegacyIndexes.js')
  await cleanupLegacyClerkSchema()
  console.log('Cleanup complete')
  await mongoose.disconnect()
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
