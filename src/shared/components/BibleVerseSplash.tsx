import React from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { getVerseSession } from "../state/verseSession";
import { colors } from "../theme";

interface Props {
  onFinish: () => void;
}

export default function BibleVerseSplash({ onFinish }: Props) {
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  const randomVerse = getVerseSession();

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      onFinish();
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <Text style={styles.title}>Daily Verse</Text>

        {/* ✅ SAFE RENDER (prevents crash + TS error) */}
        {randomVerse ? (
          <>
            <Text style={styles.verse}>
              “{randomVerse.verse}”
            </Text>

            <Text style={styles.reference}>
              {randomVerse.reference}
            </Text>
          </>
        ) : (
          <Text style={styles.verse}>
            Loading verse...
          </Text>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
  },
  content: {
    alignItems: "center",
  },
  title: {
    color: colors.accentText,
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 22,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  verse: {
    color: colors.text,
    fontSize: 26,
    lineHeight: 38,
    textAlign: "center",
    fontWeight: "700",
    marginBottom: 18,
  },
  reference: {
    color: colors.textSoft,
    fontSize: 16,
    fontWeight: "600",
  },
});
