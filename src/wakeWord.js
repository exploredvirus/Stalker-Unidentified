const DEFAULT_NAMES = ['virus', 'vyrus', 'viris', 'virusz'];

export function normalize(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Detects an address by name and returns the remaining utterance.
 * Returns null when the transcript does not address the companion.
 */
export function parseAddress(transcript, names = DEFAULT_NAMES) {
  const words = normalize(transcript).split(' ').filter(Boolean);
  if (words.length === 0) return null;

  const index = words.findIndex((word) => names.includes(word));
  if (index === -1) return null;

  const before = words.slice(0, index);
  const after = words.slice(index + 1);
  const body = (after.length > 0 ? after : before).join(' ');
  return { name: words[index], body, greetedOnly: body.length === 0 };
}

export function isAddressed(transcript, names = DEFAULT_NAMES) {
  return parseAddress(transcript, names) !== null;
}

export { DEFAULT_NAMES };
