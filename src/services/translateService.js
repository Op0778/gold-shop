/**
 * Reusable automatic translation service with two-tier caching
 * (in-memory Map + localStorage keyed by content hash).
 *
 * Security: No secret API keys are stored in frontend code.
 * If a secure backend endpoint is later configured via VITE_TRANSLATE_API_URL,
 * requests route through it automatically first.
 */

const CACHE_PREFIX = 'shnm_translate_v1';
const memoryCache = new Map();

function hashString(input) {
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return (hash >>> 0).toString(36);
}

function makeCacheKey(sourceLang, targetLang, text) {
  return `${CACHE_PREFIX}:${sourceLang}->${targetLang}:${text.length}:${hashString(text)}`;
}

function readFromCache(key) {
  if (memoryCache.has(key)) return memoryCache.get(key);
  try {
    const stored = window.localStorage.getItem(key);
    if (stored) {
      memoryCache.set(key, stored);
      return stored;
    }
  } catch {
    // Ignore storage access errors (private browsing, quota, etc.)
  }
  return null;
}

function writeToCache(key, translated) {
  if (!translated) return;
  memoryCache.set(key, translated);
  try {
    window.localStorage.setItem(key, translated);
  } catch {
    // Ignore storage quota errors gracefully.
  }
}

/**
 * Splits long text into sentence-aligned chunks <= maxLen characters
 * for endpoints that enforce query-length limits.
 */
function splitIntoChunks(text, maxLen = 420) {
  if (text.length <= maxLen) return [text];

  const sentences = text.match(/[^.!?]+[.!?]*\s*/g) || [text];
  const chunks = [];
  let current = '';

  sentences.forEach((sentence) => {
    if ((current + sentence).length <= maxLen) {
      current += sentence;
    } else {
      if (current.trim()) chunks.push(current.trim());
      if (sentence.length <= maxLen) {
        current = sentence;
      } else {
        // Split unusually long single sentence cleanly on spaces.
        const words = sentence.split(/\s+/);
        current = '';
        words.forEach((word) => {
          if ((current + ' ' + word).trim().length <= maxLen) {
            current = (current + ' ' + word).trim();
          } else {
            if (current) chunks.push(current);
            current = word;
          }
        });
      }
    }
  });

  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

async function translateViaGtx(text, sourceLang, targetLang, signal) {
  const url =
    `https://translate.googleapis.com/translate_a/single?client=gtx` +
    `&sl=${encodeURIComponent(sourceLang)}` +
    `&tl=${encodeURIComponent(targetLang)}` +
    `&dt=t&q=${encodeURIComponent(text)}`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`GTX HTTP ${response.status}`);
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('json')) {
    throw new Error('GTX returned non-JSON response (possible rate limit)');
  }

  const data = await response.json();
  if (!Array.isArray(data?.[0])) {
    throw new Error('Unexpected translation response');
  }

  const translated = data[0]
    .map((segment) => (Array.isArray(segment) ? segment[0] : ''))
    .join('')
    .trim();

  if (!translated) {
    throw new Error('Empty translation returned');
  }

  return translated;
}

async function translateViaMyMemory(text, sourceLang, targetLang, signal) {
  const chunks = splitIntoChunks(text, 420);
  const translatedChunks = [];

  for (const chunk of chunks) {
    const url =
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}` +
      `&langpair=${encodeURIComponent(`${sourceLang}|${targetLang}`)}`;

    const response = await fetch(url, { signal });
    if (!response.ok) {
      throw new Error(`MyMemory HTTP ${response.status}`);
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('json')) {
      throw new Error('MyMemory returned non-JSON response');
    }

    const data = await response.json();
    const out = data?.responseData?.translatedText;
    if (!out || data?.responseStatus >= 400) {
      throw new Error('MyMemory translation error');
    }
    translatedChunks.push(out.trim());
  }

  return translatedChunks.join(' ').trim();
}

async function translateViaBackendProxy(proxyUrl, texts, sourceLang, targetLang, signal) {
  const response = await fetch(proxyUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texts, sourceLang, targetLang }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Proxy HTTP ${response.status}`);
  }

  const data = await response.json();
  if (!Array.isArray(data?.translations) || data.translations.length !== texts.length) {
    throw new Error('Invalid proxy translation payload');
  }

  return data.translations;
}

async function translateSingleText(text, sourceLang, targetLang, signal) {
  if (!text || !text.trim() || sourceLang === targetLang) return text;

  const cacheKey = makeCacheKey(sourceLang, targetLang, text);
  const cached = readFromCache(cacheKey);
  if (cached) return cached;

  let result;
  try {
    result = await translateViaGtx(text, sourceLang, targetLang, signal);
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    result = await translateViaMyMemory(text, sourceLang, targetLang, signal);
  }

  writeToCache(cacheKey, result);
  return result;
}

/**
 * Translates an array of strings into targetLang, reusing cached results
 * whenever available so repeated language toggles make zero extra requests.
 */
export async function translateTexts(
  texts,
  { sourceLang = 'en', targetLang = 'ta', signal } = {}
) {
  if (!Array.isArray(texts) || texts.length === 0) return [];
  if (sourceLang === targetLang) return [...texts];

  // Serve directly from cache if every string is already cached.
  const cachedEntries = texts.map((t) =>
    readFromCache(makeCacheKey(sourceLang, targetLang, t))
  );
  if (cachedEntries.every(Boolean)) {
    return cachedEntries;
  }

  // Optional secure backend proxy when configured via environment variable.
  const proxyUrl = import.meta.env?.VITE_TRANSLATE_API_URL;
  if (proxyUrl) {
    try {
      const results = await translateViaBackendProxy(
        proxyUrl,
        texts,
        sourceLang,
        targetLang,
        signal
      );
      results.forEach((translated, i) => {
        writeToCache(makeCacheKey(sourceLang, targetLang, texts[i]), translated);
      });
      return results;
    } catch (err) {
      if (err?.name === 'AbortError') throw err;
      // Fall through to client-side fallback if proxy is unreachable.
    }
  }

  return Promise.all(
    texts.map((text) => translateSingleText(text, sourceLang, targetLang, signal))
  );
}
