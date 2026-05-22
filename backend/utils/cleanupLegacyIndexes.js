import mongoose from 'mongoose'

/**
 * Removes leftover Clerk indexes/fields from MongoDB (JWT auth only).
 */
export const cleanupLegacyClerkSchema = async () => {
  const db = mongoose.connection.db
  if (!db) return

  const collections = [
    { name: 'users', indexes: ['clerkId_1'], unset: ['clerkId'] },
    { name: 'savedposts', indexes: ['clerkId_1', 'clerkId_1_post_1'], unset: ['clerkId'] },
    { name: 'chathistories', indexes: ['clerkId_1'], unset: ['clerkId'] },
  ]

  for (const { name, indexes, unset } of collections) {
    try {
      const collection = db.collection(name)
      const exists = await db.listCollections({ name }).hasNext()
      if (!exists) continue

      for (const indexName of indexes) {
        try {
          await collection.dropIndex(indexName)
          console.log(`Dropped legacy index ${name}.${indexName}`)
        } catch (err) {
          if (err.code !== 27 && err.codeName !== 'IndexNotFound') {
            // ignore missing index
          }
        }
      }

      const unsetFields = Object.fromEntries(unset.map((f) => [f, '']))
      const result = await collection.updateMany({}, { $unset: unsetFields })
      if (result.modifiedCount > 0) {
        console.log(`Removed legacy Clerk fields from ${result.modifiedCount} ${name} document(s)`)
      }
    } catch (err) {
      console.warn(`Legacy cleanup (${name}):`, err.message)
    }
  }
}
