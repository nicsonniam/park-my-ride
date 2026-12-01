export interface OneMapResult {
  SEARCHVAL: string;
  ADDRESS: string;
  LATITUDE: string;
  LONGITUDE: string;
}

export interface OneMapResponse {
  totalNumPages: number;
  results: OneMapResult[];
}

export async function searchOnemap(
  searchVal: string,
  pageNum: number = 1
): Promise<OneMapResponse> {
  const endpoint = `/api/onemap/search?searchVal=${encodeURIComponent(
    searchVal
  )}&pageNum=${pageNum}`;

  const res = await fetch(endpoint);
  if (!res.ok) {
    throw new Error(`OneMap API error: ${res.status}`);
  }

  return res.json();
}
