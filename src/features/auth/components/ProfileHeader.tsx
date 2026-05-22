import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import { colors } from "../../../shared/theme";
import type { ProfileRecord, UserSession } from "../types";

interface ProfileHeaderProps {
  session: UserSession | null;
  profile: ProfileRecord | null;
}

export function ProfileHeader({ session, profile }: ProfileHeaderProps) {
  const email = session?.email ?? "No active session";
  const initial = email.charAt(0).toUpperCase();
  const displayName = profile?.fullName ?? "Attendance Admin";

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarInitial}>{initial}</Text>
        </View>
        <View style={styles.copy}>
          <Text style={styles.name}>{displayName}</Text>
          <Text numberOfLines={1} style={styles.email}>
            {profile?.email ?? email}
          </Text>
        </View>
        <View style={styles.statusBadge}>
          <MaterialIcons name="verified" size={15} color={colors.accent} />
        </View>
      </View>

      <View style={styles.roleRow}>
        <View style={styles.rolePill}>
          <Text style={styles.roleText}>{session?.role.toUpperCase() ?? "VIEWER"}</Text>
        </View>
        <Text style={styles.metaText}>Secure mobile session</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginTop: 22,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 19,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    color: colors.accentText,
    fontFamily: fontFamily.extraBold,
    fontSize: 22,
  },
  copy: {
    flex: 1,
  },
  name: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 18,
  },
  email: {
    color: colors.textSoft,
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    marginTop: 4,
  },
  statusBadge: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: colors.successSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  roleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 16,
  },
  rolePill: {
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  roleText: {
    color: colors.accentText,
    fontFamily: fontFamily.extraBold,
    fontSize: 10,
  },
  metaText: {
    color: colors.textMuted,
    fontFamily: fontFamily.bold,
    fontSize: 11,
  },
});
