import mongoose from 'mongoose'

let listenersAttached = false

export async function connectDB() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is not configured.')
  if (!listenersAttached) {
    mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected.'))
    mongoose.connection.on('reconnected', () => console.info('MongoDB reconnected.'))
    mongoose.connection.on('error', (error) => console.error('MongoDB connection error:', error.message))
    listenersAttached = true
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
  console.info('MongoDB connected.')
  return mongoose.connection
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect()
}

export function databaseStatus() {
  return ({ 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' })[mongoose.connection.readyState] || 'unknown'
}
