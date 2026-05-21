import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";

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
                <MaterialIcons name="edit" size={18} color="#C9C2FF" />
              </View>
              <Text style={styles.actionText}>Edit event</Text>
            </Pressable>
          )}

          <Pressable onPress={onDelete} style={styles.actionRow}>
            <View style={[styles.iconBox, styles.dangerIconBox]}>
              <MaterialIcons name="delete-outline" size={18} color="#FFAD89" />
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
    backgroundColor: "rgba(0,0,0,0.68)",
    justifyContent: "center",
    padding: 18,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.12)",
    backgroundColor: "#181824",
    padding: 18,
  },
  title: {
    color: "#F0EDF8",
    fontFamily: fontFamily.extraBold,
    fontSize: 18,
  },
  subtitle: {
    color: "#A9A4B7",
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    marginTop: 4,
    marginBottom: 14,
  },
  actionRow: {
    minHeight: 50,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.04)",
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
    backgroundColor: "rgba(124,120,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  dangerIconBox: {
    backgroundColor: "rgba(255,173,137,0.12)",
  },
  actionText: {
    color: "#E9E4F3",
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
  },
  dangerText: {
    color: "#FFAD89",
  },
});
