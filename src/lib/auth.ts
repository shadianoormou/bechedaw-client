import { createAuthMiddleware, APIError } from "better-auth/api";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const mongoState = globalThis as typeof globalThis & {
  bechedawAuthMongo?: MongoClient;
  bechedawAuthConnecting?: Promise<MongoClient>;
};
const mongoClient = mongoState.bechedawAuthMongo ??= new MongoClient(
  process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017",
  {maxPoolSize:5,maxIdleTimeMS:30000},
);
const database = mongoClient.db(process.env.MONGODB_DB ?? "bechedaw");

export async function connectAuthDatabase() {
  // Explicit connect recovers a closed topology; implicit driver operations do not.
  // Share concurrent attempts, but do not retain a resolved promise after an idle freeze.
  const connecting = mongoState.bechedawAuthConnecting ??= mongoClient.connect();
  try {
    await connecting;
  } finally {
    if (mongoState.bechedawAuthConnecting === connecting)
      mongoState.bechedawAuthConnecting = undefined;
  }
}

export const auth = betterAuth({
  appName: "Bechedaw",
  baseURL: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  secret:
    process.env.BETTER_AUTH_SECRET ??
    "development-only-secret-change-before-deploying-123456",
  trustedOrigins: [process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"],
  database: mongodbAdapter(database),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },
  ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        socialProviders: {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        },
      }
    : {}),
  user: {
    modelName: "users",
    additionalFields: {
      registrationIntent: { type: "string", required: false, input: true },
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: false,
      },
      sellerStatus: {
        type: "string",
        required: false,
        defaultValue: "none",
        input: false,
      },
      isBanned: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      businessName: { type: "string", required: false, input: true },
      businessDescription: { type: "string", required: false, input: true },
      phone: { type: "string", required: false, input: false },
      address: { type: "string", required: false, input: false },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      await connectAuthDatabase();
      if (
        process.env.NODE_ENV === "production" &&
        !process.env.BETTER_AUTH_SECRET
      )
        throw new APIError("SERVICE_UNAVAILABLE", {
          message: "Authentication is not configured. Please contact support.",
        });
      if (ctx.path === "/sign-up/email") {
        const password = String(ctx.body?.password ?? "");
        if (
          password.length < 6 ||
          !/[A-Z]/.test(password) ||
          !/[a-z]/.test(password)
        )
          throw new APIError("BAD_REQUEST", {
            message:
              "Use at least 6 characters, including uppercase and lowercase letters.",
          });
        if (
          ctx.body?.registrationIntent === "sell" &&
          (String(ctx.body?.businessName ?? "").trim().length < 2 ||
            String(ctx.body?.businessDescription ?? "").trim().length < 20)
        )
          throw new APIError("BAD_REQUEST", {
            message:
              "Provide a shop name and a description of at least 20 characters.",
          });
      }
    }),
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const input = user as typeof user & { registrationIntent?: string };
          return {
            data: {
              ...user,
              role: input.registrationIntent === "sell" ? "seller" : "user",
              sellerStatus:
                input.registrationIntent === "sell" ? "pending" : "none",
            },
          };
        },
        after: async (user) => {
          const input = user as typeof user & {
            role?: string;
            businessName?: string;
            businessDescription?: string;
          };
          if (input.role === "seller")
            await database
              .collection("sellerApplications")
              .insertOne({
                userId: user.id,
                businessName: input.businessName,
                businessDescription: input.businessDescription,
                status: "pending",
                reviewedBy: null,
                reviewedAt: null,
                createdAt: new Date(),
              });
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
        audience: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
      },
    }),
  ],
});
