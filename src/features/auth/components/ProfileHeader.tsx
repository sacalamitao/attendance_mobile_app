import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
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
          <MaterialIcons name="verified" size={15} color="#9DFFCA" />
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
    backgroundColor: "#191822",
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.12)",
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
    backgroundColor: "#263E55",
    borderWidth: 1,
    borderColor: "#5F67FF",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    color: "#F4F1FF",
    fontFamily: fontFamily.extraBold,
    fontSize: 22,
  },
  copy: {
    flex: 1,
  },
  name: {
    color: "#F0EDF8",
    fontFamily: fontFamily.extraBold,
    fontSize: 18,
  },
  email: {
    color: "#A9A4B7",
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    marginTop: 4,
  },
  statusBadge: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "rgba(39,216,111,0.12)",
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
    backgroundColor: "rgba(124,120,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  roleText: {
    color: "#C9C2FF",
    fontFamily: fontFamily.extraBold,
    fontSize: 10,
  },
  metaText: {
    color: "#8F899D",
    fontFamily: fontFamily.bold,
    fontSize: 11,
  },
});
