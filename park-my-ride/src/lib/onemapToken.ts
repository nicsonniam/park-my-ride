import clientPromise from "@/lib/db";

const DB_NAME = "appConfig";
const COLLECTION = "secrets";
const DOC_ID = "onemap";
const REFRESH_BUFFER_MS = 60 * 60 * 1000;

type StoredToken = {
  _id: string;
  accessToken: string;
  expiryTimestamp: number;
};

type OneMapTokenResponse = {
  access_token?: string;
  expiry_timestamp?: string | number;
};

export async function getOnemapAccessToken(): Promise<string> {
  const stored = await readStoredToken();
  if (stored && stored.expiryTimestamp - Date.now() > REFRESH_BUFFER_MS) {
    return stored.accessToken;
  }
  return refreshOnemapAccessToken();
}

export async function refreshOnemapAccessToken(): Promise<string> {
  const email = process.env.ONEMAP_EMAIL;
  const password = process.env.ONEMAP_PASSWORD;
  if (!email || !password) {
    throw new Error("ONEMAP_EMAIL and ONEMAP_PASSWORD must be set");
  }

  const res = await fetch("https://www.onemap.gov.sg/api/auth/post/getToken", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`OneMap token request failed: ${res.status}`);
  }

  const data = (await res.json()) as OneMapTokenResponse;
  if (!data.access_token || data.expiry_timestamp == null) {
    throw new Error("OneMap token response was missing access_token or expiry_timestamp");
  }

  const rawExpiry = Number(data.expiry_timestamp);
  if (!Number.isFinite(rawExpiry)) {
    throw new Error("OneMap expiry_timestamp was not a number");
  }
  const expiryTimestamp = rawExpiry > 1e12 ? rawExpiry : rawExpiry * 1000;

  const client = await clientPromise;
  await client
    .db(DB_NAME)
    .collection<StoredToken>(COLLECTION)
    .updateOne(
      { _id: DOC_ID },
      { $set: { accessToken: data.access_token, expiryTimestamp } },
      { upsert: true },
    );

  return data.access_token;
}

async function readStoredToken(): Promise<StoredToken | null> {
  const client = await clientPromise;
  return client
    .db(DB_NAME)
    .collection<StoredToken>(COLLECTION)
    .findOne({ _id: DOC_ID });
}
