/**
 * یک‌بار با URI کامل (دارای user/password) اجرا کنید، مثال:
 * MONGODB_URI='mongodb://USER:PASS@127.0.0.1:27017/bookreader?authSource=admin' node scripts/set-admin-passwords.cjs
 */
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const PASS = "Admin1234@KIsaA!";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI لازم است");
    process.exit(1);
  }
  const hash = await bcrypt.hash(PASS, 12);
  await mongoose.connect(uri);
  const r = await mongoose.connection.collection("users").updateMany(
    { isAdmin: true },
    { $set: { passwordHash: hash } }
  );
  console.log("matched:", r.matchedCount, "modified:", r.modifiedCount);
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
