import { getOnemapAccessToken } from "@/lib/onemapToken";

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",")
  : [];

function isAllowedOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin || allowedOrigins.includes(origin)) return true;

  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

export async function GET(req: Request) {
  if (!isAllowedOrigin(req)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const searchVal = searchParams.get("searchVal")?.trim() ?? "";
  const pageNum = searchParams.get("pageNum") ?? "1";

  if (searchVal.length <= 3) {
    return Response.json({ totalNumPages: 0, results: [] });
  }

  try {
    const token = await getOnemapAccessToken();
    const endpoint = `https://www.onemap.gov.sg/api/common/elastic/search?searchVal=${encodeURIComponent(
      searchVal,
    )}&returnGeom=Y&getAddrDetails=Y&pageNum=${encodeURIComponent(pageNum)}`;

    const res = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!res.ok) {
      return Response.json({ error: "OneMap search failed" }, { status: res.status });
    }

    return Response.json(await res.json());
  } catch (error) {
    console.error("OneMap search error:", error);
    return Response.json({ error: "OneMap search failed" }, { status: 500 });
  }
}
