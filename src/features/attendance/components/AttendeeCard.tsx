import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Swipeable } from "react-native-gesture-handler";

import { fontFamily } from "../../../shared/constants/typography";
import type { RegisteredAttendee } from "../types";
import { AttendeeQRCodeModal } from "./AttendeeQRCodeModal";

interface AttendeeCardProps {
  attendee: RegisteredAttendee;
  onDeleteReveal?: (attendee: RegisteredAttendee) => void;
  onPress?: () => void;
}

export function AttendeeCard({ attendee, onDeleteReveal, onPress }: AttendeeCardProps) {
  const initials = getInitials(attendee.fullName);
  const [qrVisible, setQrVisible] = React.useState(false);
  const deleteTriggeredRef = React.useRef(false);

  const handleDeleteReveal = React.useCallback(() => {
    if (deleteTriggeredRef.current) return;

    deleteTriggeredRef.current = true;
    onDeleteReveal?.(attendee);
  }, [attendee, onDeleteReveal]);

  const resetSwipeState = React.useCallback(() => {
    deleteTriggeredRef.current = false;
  }, []);

  const renderRightActions = () => (
    <Pressable onPress={handleDeleteReveal} style={styles.deleteAction}>
      <View style={styles.deleteActionInner}>
        <MaterialIcons name="delete-outline" size={22} color="#FFFFFF" />
        <Text style={styles.deleteActionText}>Delete</Text>
      </View>
    </Pressable>
  );

  return (
    <Swipeable
      friction={2}
      rightThreshold={44}
      overshootRight={false}
      renderRightActions={renderRightActions}
      onSwipeableClose={resetSwipeState}
      onSwipeableOpen={(direction) => {
        if (direction === "right") {
          handleDeleteReveal();
        }
      }}
    >
      <Pressable onPress={onPress} style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarInitials}>{initials}</Text>
        </View>

        <View style={styles.copy}>
          <Text numberOfLines={1} style={styles.name}>
            {attendee.fullName}
          </Text>
          <Text numberOfLines={1} style={styles.role}>
            {attendee.type}
          </Text>
        </View>

        <Pressable
          onPress={() => setQrVisible(true)}
          hitSlop={8}
          style={styles.qrButton}
        >
          <MaterialIcons name="qr-code-2" size={20} color="#BEB7FF" />
        </Pressable>

        <AttendeeQRCodeModal
          visible={qrVisible}
          onClose={() => setQrVisible(false)}
          qrValue={attendee.qrcode}
          attendeeName={attendee.fullName}
        />
      </Pressable>
    </Swipeable>
  );
}

function getInitials(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
  }

  return value.trim().slice(0, 2).toUpperCase() || "AT";
}

const styles = StyleSheet.create({
  card: {
    minHeight: 76,
    borderRadius: 14,
    backgroundColor: "#191822",
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.1)",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 13,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    backgroundColor: "#2F425B",
  },
  avatarInitials: {
    color: "#F5F1FF",
    fontFamily: fontFamily.extraBold,
    fontSize: 14,
  },
  copy: {
    flex: 1,
  },
  name: {
    color: "#E9E4F3",
    fontFamily: fontFamily.extraBold,
    fontSize: 15,
  },
  role: {
    color: "#A8A2B7",
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    marginTop: 3,
  },
  qrButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "rgba(124,120,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteAction: {
    justifyContent: "center",
    width: 108,
    marginVertical: 4,
    marginLeft: 10,
    borderRadius: 14,
    backgroundColor: "#FF6A4A",
  },
  deleteActionInner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  deleteActionText: {
    color: "#FFFFFF",
    fontFamily: fontFamily.extraBold,
    fontSize: 12,
  },
});
