import "server-only";

export type ImageResult = {
  url: string;
  alternatives: string[];
  credit: string;
  provider: "pexels" | "wikimedia";
};

const VERIFY_TIMEOUT_MS = 3500;
const SUCCESS_TTL_MS = 24 * 60 * 60 * 1000;
const FAILURE_TTL_MS = 5 * 60 * 1000;

type CacheEntry = { value: ImageResult | null; expires: number };
const cache = new Map<string, CacheEntry>();

function cacheKey(label: string) {
  return label.trim().toLowerCase();
}

function getCached(key: string): ImageResult | null | undefined {
  const entry = cache.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expires) {
    cache.delete(key);
    return undefined;
  }
  return entry.value;
}

function setCached(key: string, value: ImageResult | null) {
  cache.set(key, {
    value,
    expires: Date.now() + (value ? SUCCESS_TTL_MS : FAILURE_TTL_MS),
  });
}

async function verifyImage(url: string): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), VERIFY_TIMEOUT_MS);
  try {
    let res: Response;
    try {
      res = await fetch(url, {
        method: "HEAD",
        signal: controller.signal,
        cache: "no-store",
        redirect: "follow",
      });
    } catch {
      return false;
    }

    if (!res.ok) {
      const controller2 = new AbortController();
      const timer2 = setTimeout(() => controller2.abort(), VERIFY_TIMEOUT_MS);
      try {
        res = await fetch(url, {
          method: "GET",
          headers: { Range: "bytes=0-0" },
          signal: controller2.signal,
          cache: "no-store",
          redirect: "follow",
        });
      } catch {
        return false;
      } finally {
        clearTimeout(timer2);
      }
    }

    if (!res.ok && res.status !== 206) return false;
    const contentType = (res.headers.get("content-type") || "").toLowerCase();
    if (contentType && !contentType.startsWith("image/")) return false;
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function verifyMany(urls: string[]): Promise<string[]> {
  const unique = [...new Set(urls.filter(Boolean))];
  const checks = await Promise.all(
    unique.map(async (url) => ((await verifyImage(url)) ? url : null)),
  );
  return checks.filter((value): value is string => Boolean(value));
}

async function searchPexels(label: string): Promise<ImageResult | null> {
  const key = process.env.PEXELS_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(label)}&per_page=12&orientation=square`,
      { headers: { Authorization: key }, cache: "no-store" },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      photos?: {
        src?: { medium?: string; small?: string; large?: string };
        photographer?: string;
      }[];
    };

    const candidates: { url: string; credit: string }[] = [];
    for (const photo of data.photos ?? []) {
      const url = photo?.src?.medium ?? photo?.src?.small ?? photo?.src?.large;
      if (!url) continue;
      const credit = photo?.photographer
        ? `Photo by ${photo.photographer} on Pexels`
        : "Pexels";
      candidates.push({ url, credit });
    }

    const urls = candidates.map((item) => item.url);
    const verified = await verifyMany(urls.slice(0, 8));
    if (verified.length === 0) return null;

    const firstVerified = verified[0];
    const matched = candidates.find((item) => item.url === firstVerified);
    return {
      url: firstVerified,
      alternatives: verified.slice(1),
      credit: matched?.credit ?? "Pexels",
      provider: "pexels",
    };
  } catch {
    return null;
  }
}

async function searchWikimedia(label: string): Promise<ImageResult | null> {
  try {
    const res = await fetch(
      `https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(label)}&gsrlimit=12&prop=imageinfo&iiprop=url|mime|extmetadata`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            imageinfo?: {
              url?: string;
              mime?: string;
              extmetadata?: { Artist?: { value?: string } };
            }[];
          }
        >;
      };
    };

    const candidates: { url: string; credit: string }[] = [];
    for (const page of Object.values(data.query?.pages ?? {})) {
      const info = page?.imageinfo?.[0];
      const url = info?.url;
      if (!url) continue;
      if (info?.mime && !info.mime.toLowerCase().startsWith("image/")) continue;
      const artist = info?.extmetadata?.Artist?.value
        ?.replace(/<[^>]*>/g, "")
        .trim();
      const credit = artist
        ? `Image: ${artist} (Wikimedia Commons)`
        : "Wikimedia Commons";
      candidates.push({ url, credit });
    }

    const urls = candidates.map((item) => item.url);
    const verified = await verifyMany(urls.slice(0, 8));
    if (verified.length === 0) return null;

    const firstVerified = verified[0];
    const matched = candidates.find((item) => item.url === firstVerified);
    return {
      url: firstVerified,
      alternatives: verified.slice(1),
      credit: matched?.credit ?? "Wikimedia Commons",
      provider: "wikimedia",
    };
  } catch {
    return null;
  }
}

export async function searchImage(label: string): Promise<ImageResult | null> {
  const key = cacheKey(label);
  const cached = getCached(key);
  if (cached !== undefined) return cached;

  let result: ImageResult | null = null;
  if (process.env.PEXELS_API_KEY) {
    result = await searchPexels(label);
  }
  if (!result) {
    result = await searchWikimedia(label);
  }

  setCached(key, result);
  return result;
}