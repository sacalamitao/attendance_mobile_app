import React, { createContext, useContext, useMemo } from "react";

type Verse = {
  verse: string;
  reference: string;
};

const VerseContext = createContext<Verse | null>(null);

export function VerseProvider({
  children,
  verse,
}: {
  children: React.ReactNode;
  verse: Verse;
}) {
  const value = useMemo(() => verse, [verse]);

  return (
    <VerseContext.Provider value={value}>
      {children}
    </VerseContext.Provider>
  );
}

export function useVerse() {
  return useContext(VerseContext);
}