import React, { PropsWithChildren } from "react";
import { StyleSheet, Text, View, Image, Animated } from "react-native";

import { SafeScreen } from "../../../shared/components/SafeScreen";
import { useVerse } from "../../../shared/state/VerseProvider";
import { colors } from "../../../shared/theme";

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
            source={require("../../../../assets/icon.png")}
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
    backgroundColor: colors.appBackground,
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
    color: colors.text,
    fontSize: 34,
    fontWeight: "800",
  },

  subtitle: {
    color: colors.textSoft,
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
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },

  verseText: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    fontWeight: "600",
  },

  verseRef: {
    marginTop: 6,
    color: colors.textSoft,
    fontSize: 12,
    textAlign: "center",
  },

  card: {
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    gap: 12,
  },
});
