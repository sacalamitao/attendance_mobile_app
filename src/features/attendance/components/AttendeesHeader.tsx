import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";

interface AttendeesHeaderProps {
  email?: string;
}

export function AttendeesHeader({ email }: AttendeesHeaderProps) {
  const initial = (email ?? "A").charAt(0).toUpperCase();

  return (
    <View style={styles.headerRow}>
      <View style={styles.brandRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarInitial}>{initial}</Text>
        </View>
        <Text style={styles.brandTitle}>Attendance Pro</Text>
      </View>
      <MaterialIcons name="notifications-none" size={22} color="#C9C2FF" />
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#263E55",
    borderWidth: 1,
    borderColor: "#5F67FF",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    color: "#F4F1FF",
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
  },
  brandTitle: {
    color: "#D8D2FF",
    fontFamily: fontFamily.extraBold,
    fontSize: 16,
  },
});
