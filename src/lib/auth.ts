import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const mongoClient = new MongoClient(process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017");
const database = mongoClient.db(process.env.MONGODB_DB ?? "bechedaw");

export const auth = betterAuth({
  appName: "Bechedaw",
  baseURL: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET ?? "development-only-secret-change-before-deploying-123456",
  trustedOrigins: [process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"],
  database: mongodbAdapter(database),
  emailAndPassword: { enabled: true, minPasswordLength: 6, maxPasswordLength: 128 },
  user: {
    modelName: "users",
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "user", input: false },
      sellerStatus: { type: "string", required: false, defaultValue: "none", input: false },
      isBanned: { type: "boolean", required: false, defaultValue: false, input: false },
      businessName: { type: "string", required: false, input: false },
      businessDescription: { type: "string", required: false, input: false },
      phone: { type: "string", required: false, input: false },
      address: { type: "string", required: false, input: false },
    },
  },
  plugins: [jwt()],
});
