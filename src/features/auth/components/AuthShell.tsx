import React, { PropsWithChildren } from "react";
import { StyleSheet, Text, View, Image, Animated } from "react-native";

import { SafeScreen } from "../../../shared/components/SafeScreen";
import { useVerse } from "../../../shared/state/VerseProvider";

interface AuthShellProps extends PropsWithChildren {
  title: string;
  subtitle: string;
  refreshing?: boolean;
  onRefresh?: () => void;
}

export function AuthShell({
  title,
  subtitle,
  refreshing = false,
  onRefresh,
  children,
}: AuthShellProps) {
  const verse = useVerse();

  const slideAnim = React.useRef(new Animated.Value(-80)).current;
  const opacityAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (!verse) return;

    slideAnim.setValue(-80);
    opacityAnim.setValue(0);

    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 750,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 750,
        useNativeDriver: true,
      }),
    ]).start();
  }, [verse]);

  return (
    <SafeScreen
      scrollable
      style={styles.safeArea}
      contentStyle={styles.content}
      refreshing={refreshing}
      onRefresh={onRefresh}
    >
      {/* HEADER */}
      <View style={styles.headerContainer}>
        <View style={styles.logoPlaceholder}>
          <Image
            source={require("../../../../assets/jil-logo-white.png")}
            style={styles.logo}
          />
        </View>

        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      {/* VERSE (SAFE — NO CRASH EVER) */}
      {verse && (
        <Animated.View
          style={[
            styles.verseCard,
            {
              opacity: opacityAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={styles.verseText}>“{verse.verse}”</Text>
          <Text style={styles.verseRef}>{verse.reference}</Text>
        </Animated.View>
      )}

      {/* FORM */}
      <View style={styles.card}>{children}</View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: "#090B18",
  },
  content: {
    paddingHorizontal: 20,
    paddingVertical: 28,
    justifyContent: "center",
  },

  headerContainer: {
    alignItems: "center",
    marginBottom: 18,
  },

  logoPlaceholder: {
    width: 100,
    height: 100,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  logo: {
    width: 100,
    height: 100,
    resizeMode: "contain",
  },

  title: {
    color: "#F4F5FF",
    fontSize: 34,
    fontWeight: "800",
  },

  subtitle: {
    color: "#B8BEDA",
    marginTop: 8,
    fontSize: 16,
    textAlign: "center",
    maxWidth: 290,
    lineHeight: 24,
  },

  verseCard: {
    marginTop: 14,
    marginBottom: 16,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "rgba(99,102,241,0.12)",
    borderWidth: 1,
    borderColor: "rgba(132,143,255,0.25)",
  },

  verseText: {
    color: "#F4F5FF",
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    fontWeight: "600",
  },

  verseRef: {
    marginTop: 6,
    color: "#B8BEDA",
    fontSize: 12,
    textAlign: "center",
  },

  card: {
    borderRadius: 24,
    backgroundColor: "rgba(20,22,42,0.92)",
    borderWidth: 1,
    borderColor: "rgba(132,143,255,0.24)",
    padding: 18,
    gap: 12,
  },
});