import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import type { RegisteredAttendee } from "../types";
import { AttendeeQRCodeModal } from "../components/AttendeeQRCodeModal";
import { colors } from "../../../shared/theme";


interface AttendeeDetailScreenProps {
  attendee: RegisteredAttendee;
  onBack: () => void;
  onDelete: () => void;
  onEdit: () => void;
  onRefresh: () => void;
  refreshing: boolean;
}

export function AttendeeDetailScreen({ attendee, onBack, onDelete, onEdit, onRefresh, refreshing }: AttendeeDetailScreenProps) {
  const [qrVisible, setQrVisible] = React.useState(false);
  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
            progressBackgroundColor={colors.surface}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <Pressable onPress={onBack} style={styles.iconButton}>
            <MaterialIcons name="arrow-back" size={21} color={colors.text} />
          </Pressable>
          <Text numberOfLines={1} style={styles.headerTitle}>
            Attendee Details
          </Text>
          <View style={styles.headerActions}>
            <Pressable onPress={onDelete} style={styles.statusIcon}>
              <MaterialIcons name="delete" size={18} color="#C83F56" />
            </Pressable>
            <Pressable onPress={onEdit} style={styles.statusIcon}>
              <MaterialIcons name="edit" size={18} color={colors.accentText} />
            </Pressable>
          </View>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarInitials}>{getInitials(attendee.fullName)}</Text>
          </View>
          <Text style={styles.name}>{attendee.fullName}</Text>
          <Text style={styles.role}>{attendee.type ?? "Unspecified"}</Text>
          <View style={styles.statusBadge}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>REGISTERED</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Pressable
            style={styles.section}
            onPress={() => setQrVisible(true)}
          >
            <Text style={styles.sectionTitle}>QR Access</Text>
            <InfoRow icon="qr-code-2" label="QR Code" value={attendee.qrcode} />
          </Pressable>
          <AttendeeQRCodeModal
            visible={qrVisible}
            onClose={() => setQrVisible(false)}
            qrValue={attendee.qrcode}
            attendeeName={attendee.fullName}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact</Text>
          <InfoRow icon="mail-outline" label="Email" value={attendee.email ?? "Not provided"} />
          <InfoRow icon="phone" label="Phone" value={attendee.phone ?? "Not provided"} />
          <InfoRow icon="cake" label="Birthdate" value={attendee.birthdate} />
          <InfoRow icon="location-on" label="Address" value={attendee.address ?? "Not provided"} />
        </View>
      </ScrollView>
    </View>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ComponentProps<typeof MaterialIcons>["name"];
  label: string;
  value: string;
}) {
  return (
        <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <MaterialIcons name={icon} size={18} color={colors.accentText} />
      </View>
      <View style={styles.infoCopy}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text numberOfLines={2} style={styles.infoValue}>
          {value}
        </Text>
      </View>
    </View>
  );
}

function getInitials(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
  return value.trim().slice(0, 2).toUpperCase() || "AT";
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 96,
  },
  headerRow: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 18,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  profileCard: {
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    padding: 18,
    marginTop: 16,
  },
  avatar: {
    width: 78,
    height: 78,
    borderRadius: 24,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatarInitials: {
    color: colors.accentText,
    fontFamily: fontFamily.extraBold,
    fontSize: 23,
  },
  name: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 22,
    marginTop: 14,
  },
  role: {
    color: colors.textSoft,
    fontFamily: fontFamily.bold,
    fontSize: 12,
    marginTop: 4,
  },
  statusBadge: {
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.surfaceSoft,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    marginTop: 14,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent,
  },
  statusText: {
    color: colors.textSoft,
    fontFamily: fontFamily.extraBold,
    fontSize: 9,
  },
  section: {
    gap: 10,
    marginTop: 20,
  },
  sectionTitle: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 14,
    marginBottom: 2,
  },
  infoRow: {
    minHeight: 62,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 13,
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  infoCopy: {
    flex: 1,
  },
  infoLabel: {
    color: colors.textMuted,
    fontFamily: fontFamily.bold,
    fontSize: 10,
  },
  infoValue: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
    marginTop: 3,
  },
  qrButton: {
    backgroundColor: colors.accent,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },

  qrButtonText: {
    color: colors.textOnAccent,
    fontSize: 16,
    fontWeight: "600",
  },
});
