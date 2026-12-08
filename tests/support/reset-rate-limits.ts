/** Test helper: clears rate-limit counters in the LOCAL test database only. */
import mongoose from "mongoose";
const uri = process.env.MONGODB_URI ?? "";
if (!/127\.0\.0\.1:27099/.test(uri)) {
  console.error("Refusing to reset: not the local test database.");
  process.exit(1);
}
(async () => {
  await mongoose.connect(uri);
  await mongoose.connection.collection("ratelimits").deleteMany({});
  await mongoose.disconnect();
  console.log("Rate limits cleared.");
})();
