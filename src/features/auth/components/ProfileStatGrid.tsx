import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import { colors } from "../../../shared/theme";

interface ProfileStat {
  icon: React.ComponentProps<typeof MaterialIcons>["name"];
  label: string;
  value: string;
}

interface ProfileStatGridProps {
  stats: ProfileStat[];
}

export function ProfileStatGrid({ stats }: ProfileStatGridProps) {
  return (
    <View style={styles.grid}>
      {stats.map((stat) => (
        <View key={stat.label} style={styles.card}>
          <View style={styles.iconBox}>
            <MaterialIcons name={stat.icon} size={18} color={colors.accentText} />
          </View>
          <Text style={styles.value}>{stat.value}</Text>
          <Text style={styles.label}>{stat.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  card: {
    flex: 1,
    minHeight: 102,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    justifyContent: "space-between",
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 11,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  value: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 19,
  },
  label: {
    color: colors.textMuted,
    fontFamily: fontFamily.bold,
    fontSize: 10,
  },
});
