import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../constants/typography";

function getDisplayName(email?: string | null) {
  if (!email) return "Explorer";

  const localPart = email.split("@")[0] ?? "";
  const words = localPart
    .replace(/[._-]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return "Explorer";

  return words
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(" ");
}

interface ScreenHeroHeaderProps {
  email?: string | null;
  title: string;
}

export function ScreenHeroHeader({ email, title }: ScreenHeroHeaderProps) {
  const displayName = getDisplayName(email);
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <View style={styles.header}>
      <View style={styles.left}>
        <View style={styles.avatar}>
          <Text style={styles.avatarInitial}>{initial}</Text>
        </View>
        <View>
          <Text style={styles.kicker}>Hi, {displayName}</Text>
          <Text style={styles.title}>{title}</Text>
        </View>
      </View>
      <View style={styles.iconWrap}>
        <MaterialIcons name="notifications-none" size={22} color="#EEF5FF" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#263E55",
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    color: "#F4F1FF",
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
  },
  kicker: {
    color: "#D8D2FF",
    fontFamily: fontFamily.bold,
    fontSize: 12,
  },
  title: {
    marginTop: 1,
    color: "#ECE8F4",
    fontFamily: fontFamily.extraBold,
    fontSize: 19,
    letterSpacing: 0.2,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#181824",
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.12)",
  },
});
