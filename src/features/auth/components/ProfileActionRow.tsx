import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import { colors } from "../../../shared/theme";

interface ProfileActionRowProps {
  destructive?: boolean;
  icon: React.ComponentProps<typeof MaterialIcons>["name"];
  label: string;
  onPress?: () => void;
  value?: string;
}

export function ProfileActionRow({ destructive, icon, label, onPress, value }: ProfileActionRowProps) {
  const resolvedIconColor = destructive ? "#C83F56" : colors.accentText;

  return (
    <Pressable onPress={onPress} style={styles.row}>
      <View style={[styles.iconBox, destructive && styles.destructiveIconBox]}>
        <MaterialIcons name={icon} size={19} color={resolvedIconColor} />
      </View>
      <Text style={[styles.label, destructive && styles.destructiveLabel]}>{label}</Text>
      {value ? <Text style={styles.value}>{value}</Text> : null}
      <MaterialIcons name="chevron-right" size={22} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 58,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 13,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  destructiveIconBox: {
    backgroundColor: colors.dangerSoft,
  },
  label: {
    flex: 1,
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 14,
  },
  destructiveLabel: {
    color: "#C83F56",
  },
  value: {
    color: colors.textMuted,
    fontFamily: fontFamily.bold,
    fontSize: 11,
  },
});
