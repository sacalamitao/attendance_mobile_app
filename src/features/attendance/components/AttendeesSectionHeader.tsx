import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import { colors } from "../../../shared/theme";

interface AttendeesSectionHeaderProps {
  total: number;
}

export function AttendeesSectionHeader({ total }: AttendeesSectionHeaderProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>Registered Attendees</Text>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{total} TOTAL</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 22,
  },
  title: {
    flex: 1,
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 20,
  },
  badge: {
    height: 26,
    borderRadius: 9,
    backgroundColor: colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 9,
  },
  badgeText: {
    color: colors.textSoft,
    fontFamily: fontFamily.extraBold,
    fontSize: 10,
  },
});
