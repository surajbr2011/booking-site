import { MongoClient } from "mongodb";

let clientPromise = null;
let indexesReady = null;

/** Reused across warm invocations of the function. */
export async function getDb() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");
  if (!clientPromise) {
    const client = new MongoClient(process.env.MONGODB_URI, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000 });
    clientPromise = client.connect().catch((e) => {
      clientPromise = null;
      throw e;
    });
  }
  const client = await clientPromise;
  const db = client.db(process.env.MONGODB_DB || "exotica");
  if (!indexesReady) indexesReady = ensureIndexes(db).catch((e) => { indexesReady = null; throw e; });
  await indexesReady;
  return { client, db };
}

async function ensureIndexes(db) {
  await Promise.all([
    db.collection("bookings").createIndex({ reference: 1 }, { unique: true }),
    db.collection("bookings").createIndex({ razorpayOrderId: 1 }, { unique: true, partialFilterExpression: { razorpayOrderId: { $type: "string" } } }),
    db.collection("bookings").createIndex({ roomId: 1, checkIn: 1, checkOut: 1 }),
    db.collection("bookings").createIndex({ guestEmail: 1 }),
    db.collection("bookings").createIndex({ userId: 1 }),
    db.collection("users").createIndex({ email: 1 }, { unique: true }),
    db.collection("attempts").createIndex({ createdAt: 1 }, { expireAfterSeconds: 86400 }),
    db.collection("attempts").createIndex({ scope: 1, key: 1, createdAt: 1 }),
    db.collection("contacts").createIndex({ createdAt: -1 }),
  ]);
}

/* ---------- simple rate limiting ---------- */
export async function throttleCheck(db, scope, key, ip, { perKey = 5, perIp = 20, minutes = 15 } = {}) {
  const since = new Date(Date.now() - minutes * 60000);
  const col = db.collection("attempts");
  const [byKey, byIp] = await Promise.all([
    col.countDocuments({ scope, key, createdAt: { $gt: since } }),
    col.countDocuments({ scope, ip, createdAt: { $gt: since } }),
  ]);
  return byKey < perKey && byIp < perIp;
}
export const throttleFail = (db, scope, key, ip) => db.collection("attempts").insertOne({ scope, key, ip, createdAt: new Date() });
export const throttleClear = (db, scope, key) => db.collection("attempts").deleteMany({ scope, key });
