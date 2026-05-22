import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import { colors } from "../../../shared/theme";

interface ConfirmDeleteEventModalProps {
  eventTitle: string;
  loading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  visible: boolean;
}

export function ConfirmDeleteEventModal({
  eventTitle,
  loading,
  onCancel,
  onConfirm,
  visible,
}: ConfirmDeleteEventModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.iconBadge}>
            <MaterialIcons name="delete-outline" size={28} color={colors.textOnAccent} />
          </View>
          <Text style={styles.title}>Delete event?</Text>
          <Text style={styles.subtitle}>
            {eventTitle} will be removed from the activity list and its attendee links will be deleted.
          </Text>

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
