import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import type { RegisteredAttendee } from "../types";
import { AttendeeQRCodeModal } from "../components/AttendeeQRCodeModal";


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
            tintColor="#C9C2FF"
            colors={["#615BFF"]}
            progressBackgroundColor="#181824"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <Pressable onPress={onBack} style={styles.iconButton}>
            <MaterialIcons name="arrow-back" size={21} color="#F0EDF8" />
          </Pressable>
          <Text numberOfLines={1} style={styles.headerTitle}>
            Attendee Details
          </Text>
          <View style={styles.headerActions}>
            <Pressable onPress={onDelete} style={styles.statusIcon}>
              <MaterialIcons name="delete" size={18} color="#FFAD89" />
            </Pressable>
            <Pressable onPress={onEdit} style={styles.statusIcon}>
              <MaterialIcons name="edit" size={18} color="#C9C2FF" />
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
        <MaterialIcons name={icon} size={18} color="#C9C2FF" />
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
    backgroundColor: "#0E0D16",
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
    backgroundColor: "#1B1A26",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    color: "#F0EDF8",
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
    backgroundColor: "#1B1A26",
    alignItems: "center",
    justifyContent: "center",
  },
  profileCard: {
    borderRadius: 18,
    backgroundColor: "#191822",
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.12)",
    alignItems: "center",
    padding: 18,
    marginTop: 16,
  },
  avatar: {
    width: 78,
    height: 78,
    borderRadius: 24,
    backgroundColor: "#2F425B",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  avatarInitials: {
    color: "#F5F1FF",
    fontFamily: fontFamily.extraBold,
    fontSize: 23,
  },
  name: {
    color: "#F0EDF8",
    fontFamily: fontFamily.extraBold,
    fontSize: 22,
    marginTop: 14,
  },
  role: {
    color: "#A9A4B7",
    fontFamily: fontFamily.bold,
    fontSize: 12,
    marginTop: 4,
  },
  statusBadge: {
    height: 26,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.07)",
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
    backgroundColor: "#858093",
  },
  statusText: {
    color: "#A8A2B7",
    fontFamily: fontFamily.extraBold,
    fontSize: 9,
  },
  section: {
    gap: 10,
    marginTop: 20,
  },
  sectionTitle: {
    color: "#D9D4E6",
    fontFamily: fontFamily.extraBold,
    fontSize: 14,
    marginBottom: 2,
  },
  infoRow: {
    minHeight: 62,
    borderRadius: 14,
    backgroundColor: "#191822",
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.1)",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 13,
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "rgba(124,120,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  infoCopy: {
    flex: 1,
  },
  infoLabel: {
    color: "#8F899D",
    fontFamily: fontFamily.bold,
    fontSize: 10,
  },
  infoValue: {
    color: "#E9E4F3",
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
    marginTop: 3,
  },
  qrButton: {
    backgroundColor: "#111",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },

  qrButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
