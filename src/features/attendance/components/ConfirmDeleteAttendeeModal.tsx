import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import type { RegisteredAttendee } from "../types";
import { colors } from "../../../shared/theme";

interface ConfirmDeleteAttendeeModalProps {
  attendee: RegisteredAttendee | null;
  errorMessage?: string | null;
  loading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  visible: boolean;
}

export function ConfirmDeleteAttendeeModal({
  attendee,
  errorMessage,
  loading,
  onCancel,
  onConfirm,
  visible,
}: ConfirmDeleteAttendeeModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.iconBadge}>
            <MaterialIcons name="delete-outline" size={28} color={colors.textOnAccent} />
          </View>

          <Text style={styles.title}>Delete attendee?</Text>
          <Text style={styles.subtitle}>
            {attendee ? `${attendee.fullName} will be removed from the master attendee list and all event records.` : "This attendee will be removed from the master attendee list and all event records."}
          </Text>

          {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

          <View style={styles.actionsRow}>
            <Pressable disabled={loading} onPress={onCancel} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Cancel</Text>
            </Pressable>
            <Pressable disabled={loading} onPress={onConfirm} style={[styles.primaryButton, loading && styles.disabled]}>
              <Text style={styles.primaryButtonText}>{loading ? "Deleting..." : "Delete"}</Text>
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
    backgroundColor: "rgba(23, 32, 51, 0.18)",
    justifyContent: "center",
    padding: 18,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 18,
  },
  iconBadge: {
    width: 52,
    height: 52,
    borderRadius: 17,
    backgroundColor: "#C83F56",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  title: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 20,
  },
  subtitle: {
    color: colors.textSoft,
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  errorText: {
    color: "#C83F56",
    fontFamily: fontFamily.bold,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 10,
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
    backgroundColor: colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
  },
  primaryButton: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: "#C83F56",
    alignItems: "center",
    justifyContent: "center",
  },
  disabled: {
    opacity: 0.55,
  },
  primaryButtonText: {
    color: colors.textOnAccent,
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
  },
});
