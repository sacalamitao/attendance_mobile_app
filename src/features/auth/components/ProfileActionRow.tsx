import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";

interface ProfileActionRowProps {
  destructive?: boolean;
  icon: React.ComponentProps<typeof MaterialIcons>["name"];
  label: string;
  onPress?: () => void;
  value?: string;
}

export function ProfileActionRow({ destructive, icon, label, onPress, value }: ProfileActionRowProps) {
  const iconColor = destructive ? "#FFAD89" : "#C9C2FF";

  return (
    <Pressable onPress={onPress} style={styles.row}>
      <View style={[styles.iconBox, destructive && styles.destructiveIconBox]}>
        <MaterialIcons name={icon} size={19} color={iconColor} />
      </View>
      <Text style={[styles.label, destructive && styles.destructiveLabel]}>{label}</Text>
      {value ? <Text style={styles.value}>{value}</Text> : null}
      <MaterialIcons name="chevron-right" size={22} color="#756F86" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 58,
    borderRadius: 14,
    backgroundColor: "#191822",
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.1)",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 13,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "rgba(124,120,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  destructiveIconBox: {
    backgroundColor: "rgba(255,173,137,0.12)",
  },
  label: {
    flex: 1,
    color: "#E9E4F3",
    fontFamily: fontFamily.extraBold,
    fontSize: 14,
  },
  destructiveLabel: {
    color: "#FFB79A",
  },
  value: {
    color: "#8F899D",
    fontFamily: fontFamily.bold,
    fontSize: 11,
  },
});
