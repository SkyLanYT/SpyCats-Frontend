const CAT_API = "https://api.thecatapi.com/v1";
const KEY = process.env.NEXT_PUBLIC_CATAPI_KEY;

type Breed = { id: string; name: string };
type ImageItem = { url: string };

const headers: HeadersInit = KEY ? { "x-api-key": KEY } : {};

const breedCache = new Map<string, string>();
const imgCache = new Map<string, string>();

async function ensureBreedsLoaded() {
  if (breedCache.size > 0) return;
  const res = await fetch(`${CAT_API}/breeds`, { headers, cache: "force-cache" });
  const data = (await res.json()) as Breed[];
  data.forEach((b) => breedCache.set(b.name.trim().toLowerCase(), b.id));
}

export async function getBreedImageByName(breedName: string): Promise<string | null> {
  try {
    await ensureBreedsLoaded();
    const id = breedCache.get(breedName.trim().toLowerCase());
    if (!id) return null;

    const cached = imgCache.get(id);
    if (cached) return cached;

    const res = await fetch(`${CAT_API}/images/search?limit=1&breed_ids=${id}`, { headers, cache: "no-store" });
    const data = (await res.json()) as ImageItem[];
    const url = data?.[0]?.url ?? null;
    if (url) imgCache.set(id, url);
    return url;
  } catch {
    return null;
  }
}
