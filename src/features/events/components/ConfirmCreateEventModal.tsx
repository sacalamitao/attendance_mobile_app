import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import { formatEventDate, formatEventTime } from "../utils/eventDate";

interface ConfirmCreateEventModalProps {
  date: string;
  description?: string;
  errorMessage?: string | null;
  confirmLabel?: string;
  location?: string;
  loading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
  visible: boolean;
}

export function ConfirmCreateEventModal({
  date,
  description,
  errorMessage,
  confirmLabel = "Create",
  location,
  loading,
  onCancel,
  onConfirm,
  title,
  visible,
}: ConfirmCreateEventModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.iconBadge}>
            <MaterialIcons name="event-available" size={28} color="#FFFFFF" />
          </View>
          <Text style={styles.title}>Confirm event</Text>
          <Text style={styles.subtitle}>Review the details before creating this event.</Text>

          <View style={styles.summaryCard}>
            <Text numberOfLines={1} style={styles.eventTitle}>
              {title}
            </Text>
            <Text numberOfLines={1} style={styles.eventMeta}>
              {location || "No location"}
            </Text>
            {description ? (
              <Text numberOfLines={2} style={styles.eventDescription}>
                {description}
              </Text>
            ) : null}
            <View style={styles.eventDateRow}>
              <MaterialIcons name="event" size={15} color="#AFAAFF" />
              <Text style={styles.eventDateText}>{formatEventDate(date)}</Text>
            </View>
            <View style={styles.eventDateRow}>
              <MaterialIcons name="schedule" size={15} color="#AFAAFF" />
              <Text style={styles.eventDateText}>{formatEventTime(date)}</Text>
            </View>
          </View>

          {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

          <View style={styles.actionsRow}>
            <Pressable disabled={loading} onPress={onCancel} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Cancel</Text>
            </Pressable>
            <Pressable disabled={loading} onPress={onConfirm} style={[styles.primaryButton, loading && styles.disabled]}>
              <Text style={styles.primaryButtonText}>
                {loading ? (confirmLabel === "Save" ? "Saving..." : "Creating...") : confirmLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.72)",
    justifyContent: "center",
    padding: 18,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.16)",
    backgroundColor: "#181824",
    padding: 18,
  },
  iconBadge: {
    width: 52,
    height: 52,
    borderRadius: 17,
    backgroundColor: "#615BFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  title: {
    color: "#F0EDF8",
    fontFamily: fontFamily.extraBold,
    fontSize: 20,
  },
  subtitle: {
    color: "#A9A4B7",
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    marginTop: 4,
  },
  summaryCard: {
    borderRadius: 14,
    backgroundColor: "#211F2D",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    padding: 14,
    gap: 8,
    marginTop: 16,
  },
  eventTitle: {
    color: "#FFFFFF",
    fontFamily: fontFamily.extraBold,
    fontSize: 16,
  },
  eventMeta: {
    color: "#A9A4B7",
    fontFamily: fontFamily.semibold,
    fontSize: 12,
  },
  eventDescription: {
    color: "#898397",
    fontFamily: fontFamily.semibold,
    fontSize: 11,
    lineHeight: 16,
  },
  eventDateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  eventDateText: {
    color: "#DAD5E6",
    fontFamily: fontFamily.bold,
    fontSize: 12,
  },
  errorText: {
    color: "#FFAD89",
    fontFamily: fontFamily.bold,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 12,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  secondaryButton: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.06)",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    color: "#D7D3E8",
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
  },
  primaryButton: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: "#615BFF",
    alignItems: "center",
    justifyContent: "center",
  },
  disabled: {
    opacity: 0.55,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
  },
});
