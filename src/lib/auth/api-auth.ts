import { NextRequest, NextResponse } from "next/server";
import { getUserFromToken } from "./verify-token";

export function withAuth(
  handler: (req: NextRequest, context: { user: any }) => Promise<Response>
) {
  // Takes only the request: the route context was never used, and Next 15 rejects
  // an optional (possibly undefined) second argument on route handler exports.
  return async (req: NextRequest): Promise<Response> => {
    const authHeader = req.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const user = await getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return handler(req, { user });
  };
}
