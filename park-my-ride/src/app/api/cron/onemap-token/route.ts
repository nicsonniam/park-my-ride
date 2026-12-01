import { refreshOnemapAccessToken } from "@/lib/onemapToken";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");

  if (!secret || auth !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await refreshOnemapAccessToken();
    return Response.json({ ok: true });
  } catch (error) {
    console.error("OneMap token refresh failed:", error);
    return Response.json({ error: "Token refresh failed" }, { status: 500 });
  }
}
