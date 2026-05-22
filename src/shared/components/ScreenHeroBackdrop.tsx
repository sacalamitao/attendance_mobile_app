import React from "react";
import { Animated, StyleSheet, View, ViewProps } from "react-native";
import { gradients } from "../theme";

interface ScreenHeroBackdropProps extends ViewProps {
  variant?: "default" | "wide";
}

export function ScreenHeroBackdrop({ style, variant = "default", ...props }: ScreenHeroBackdropProps) {
  const progress = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.spring(progress, {
        toValue: 1,
        useNativeDriver: true,
        damping: 14,
        stiffness: 120,
        mass: 0.9,
      }),
    ]).start();
  }, [progress]);

  const topTranslate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-18, 0],
  });
  const bottomTranslate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 0],
  });
  const glowOpacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });
  const glowScale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.86, 1],
  });

  return (
    <View pointerEvents="none" style={[styles.container, variant === "wide" && styles.containerWide, style]} {...props}>
      <Animated.View
        style={[
          styles.topGlow,
          variant === "wide" && styles.topGlowWide,
          {
            opacity: glowOpacity,
            transform: [{ translateY: topTranslate }, { scale: glowScale }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.bottomGlow,
          variant === "wide" && styles.bottomGlowWide,
          {
            opacity: glowOpacity,
            transform: [{ translateY: bottomTranslate }, { scale: glowScale }],
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
  },
  containerWide: {
    top: -8,
  },
  topGlow: {
    position: "absolute",
    top: -54,
    right: -20,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: gradients.heroTop,
  },
  topGlowWide: {
    top: -42,
    right: -30,
    width: 206,
    height: 206,
  },
  bottomGlow: {
    position: "absolute",
    bottom: -80,
    left: -58,
    width: 176,
    height: 176,
    borderRadius: 88,
    backgroundColor: gradients.heroBottom,
  },
  bottomGlowWide: {
    bottom: -72,
    left: -62,
    width: 188,
    height: 188,
  },
});
