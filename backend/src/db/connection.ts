import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { config } from '../config';

let memoryServer: { stop: () => Promise<boolean>; getUri: () => string } | null = null;

/**
 * Connects to MongoDB.
 *  - MONGODB_URI set: connect to it (local server, Docker or MongoDB Atlas).
 *  - Not set (development/test only): start an embedded MongoDB. In development the
 *    data is kept on disk in backend/.data/mongo so it survives restarts.
 */
export async function connectDatabase(options: { ephemeral?: boolean } = {}): Promise<string> {
  let uri = config.mongoUri;

  if (!uri) {
    if (config.isProduction) throw new Error('MONGODB_URI is required in production.');
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const persistent = !options.ephemeral && !config.isTest;
    const dbPath = path.join(config.dataDir, 'mongo');
    if (persistent) fs.mkdirSync(dbPath, { recursive: true });
    const server = await MongoMemoryServer.create({
      instance: persistent ? { dbPath, storageEngine: 'wiredTiger', port: 27027 } : {},
    });
    memoryServer = server;
    uri = server.getUri('valoir');
    if (!config.isTest) {
      console.log(`[db] Using embedded MongoDB${persistent ? ` (data in ${dbPath})` : ' (temporary)'}`);
    }
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  return uri;
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
