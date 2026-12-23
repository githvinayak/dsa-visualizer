import { MongoClient } from 'mongodb';

const globalForMongo = globalThis as typeof globalThis & {
  mongoClientPromise?: Promise<MongoClient>;
};

export function getMongoClient() {
  const uri = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/dsa_code';
  if (!globalForMongo.mongoClientPromise) {
    // The driver connects lazily on the first query. This keeps Next's build
    // from trying to reach MongoDB while compiling routes.
    globalForMongo.mongoClientPromise = Promise.resolve(new MongoClient(uri));
  }
  return globalForMongo.mongoClientPromise;
}
