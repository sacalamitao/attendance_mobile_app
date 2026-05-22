import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import { colors } from "../../../shared/theme";

interface EventActionsModalProps {
  eventTitle: string;
  eventClosed?: boolean;
  onClose: () => void;
  onDelete: () => void;
  onEdit: () => void;
  visible: boolean;
}

export function EventActionsModal({ eventTitle, eventClosed, onClose, onDelete, onEdit, visible }: EventActionsModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={styles.card}>
          <Text style={styles.title} numberOfLines={1}>
            {eventTitle}
          </Text>
          <Text style={styles.subtitle}>Choose an action for this activity.</Text>

          {eventClosed ? null : (
            <Pressable onPress={onEdit} style={styles.actionRow}>
              <View style={styles.iconBox}>
                <MaterialIcons name="edit" size={18} color={colors.accentText} />
              </View>
              <Text style={styles.actionText}>Edit event</Text>
            </Pressable>
          )}

          <Pressable onPress={onDelete} style={styles.actionRow}>
            <View style={[styles.iconBox, styles.dangerIconBox]}>
              <MaterialIcons name="delete-outline" size={18} color="#C83F56" />
            </View>
            <Text style={[styles.actionText, styles.dangerText]}>Delete event</Text>
          </Pressable>
        </View>
      </Pressable>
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
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 18,
  },
  title: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 18,
  },
  subtitle: {
    color: colors.textSoft,
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    marginTop: 4,
    marginBottom: 14,
  },
  actionRow: {
    minHeight: 50,
    borderRadius: 13,
    backgroundColor: colors.surfaceSoft,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    marginTop: 10,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 11,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  dangerIconBox: {
    backgroundColor: colors.dangerSoft,
  },
  actionText: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
  },
  dangerText: {
    color: "#C83F56",
  },
});
