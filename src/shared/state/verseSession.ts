let currentVerse: {
  verse: string;
  reference: string;
} | null = null;

export function setVerseSession(v: { verse: string; reference: string }) {
  currentVerse = v;
}

export function getVerseSession() {
  return currentVerse;
}