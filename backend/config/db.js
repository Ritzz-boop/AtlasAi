import dns from 'dns'
import mongoose from 'mongoose'

// Windows/local networks often block Node's SRV DNS via the router (querySrv ECONNREFUSED).
// Public DNS fixes mongodb+srv resolution while nslookup still works.
const dnsServers = process.env.DNS_SERVERS?.split(',').map((s) => s.trim()).filter(Boolean)
if (dnsServers?.length) {
  dns.setServers(dnsServers)
} else {
  dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1'])
}

export const connectDB = async () => {
  const uri = process.env.MONGO_URI
  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables')
  }

  mongoose.set('strictQuery', true)
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 15000,
  })

  const { cleanupLegacyClerkSchema } = await import('../utils/cleanupLegacyIndexes.js')
  await cleanupLegacyClerkSchema()

  console.log('MongoDB connected')
}
