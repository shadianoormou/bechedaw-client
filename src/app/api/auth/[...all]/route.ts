import { toNextJsHandler } from "better-auth/next-js";
import { auth, connectAuthDatabase } from "@/lib/auth";

const handlers = toNextJsHandler(auth);

export async function GET(request: Request) {
  await connectAuthDatabase();
  return handlers.GET(request);
}

export async function POST(request: Request) {
  await connectAuthDatabase();
  return handlers.POST(request);
}
