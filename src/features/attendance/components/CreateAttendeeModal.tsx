import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import type { CreateAttendeePayload } from "../types";
import { randomUUID } from "expo-crypto";
import { ExpoBirthdatePicker } from "../../../shared/components/ExpoBirthdatePicker";
import type { RegisteredAttendee } from "../types";
import { colors } from "../../../shared/theme";

interface CreateAttendeeModalProps {
  errorMessage?: string | null;
  initialAttendee?: RegisteredAttendee | null;
  loading: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateAttendeePayload) => void;
  submitLabel?: string;
  title?: string;
  visible: boolean;
}

const TYPE_OPTIONS = ["Men's", "KKB", "Women's", "Children", "YAN"];

export function CreateAttendeeModal({
  errorMessage,
  initialAttendee,
  loading,
  onClose,
  onSubmit,
  submitLabel = "Create Attendee",
  title = "Add Attendee",
  visible,
}: CreateAttendeeModalProps) {
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [type, setType] = React.useState("");
  const [typeOpen, setTypeOpen] = React.useState(false);

  // ✅ Calendar state (replaces birthdate input)
  const [date, setDate] = React.useState<Date | null>(null);
  const [address, setAddress] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!visible) {
      setFullName("");
      setEmail("");
      setPhone("");
      setType("");
      setTypeOpen(false);
      setDate(null);
      setAddress("");
      setFormError(null);
      return;
    }

    if (initialAttendee) {
      setFullName(initialAttendee.fullName);
      setEmail(initialAttendee.email ?? "");
      setPhone(initialAttendee.phone ?? "");
      setType(initialAttendee.type);
      setDate(initialAttendee.birthdate ? new Date(`${initialAttendee.birthdate}T00:00:00`) : null);
      setAddress(initialAttendee.address ?? "");
    }
  }, [visible, initialAttendee]);

  const submit = () => {
    const trimmedName = fullName.trim();
    const trimmedType = type.trim();

    if (!trimmedName || !trimmedType || !date) {
      setFormError("Enter full name, attendee type, and birthdate.");
      return;
    }

    setFormError(null);

    onSubmit({
      fullName: trimmedName,
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      type: trimmedType,
      qrcode: initialAttendee?.qrcode ?? randomUUID(),
      birthdate: (date ?? new Date()).toISOString().split("T")[0],
      address: address.trim() || undefined,
    });
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <MaterialIcons name="close" size={22} color={colors.text} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Full name"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />

            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="Phone"
              placeholderTextColor={colors.textMuted}
              keyboardType="phone-pad"
              style={styles.input}
            />

            {/* ✅ TYPE SELECT */}
            <Pressable onPress={() => setTypeOpen(true)} style={styles.input}>
              <Text style={{ color: type ? colors.text : colors.textMuted }}>
                {type || "Select Type (Men's, KKB, Women's, Children, YAN)"}
              </Text>
            </Pressable>

            {/* ✅ BIRTHDATE CALENDAR PICKER */}
            <View style={{ marginBottom: 10 }}>
              <ExpoBirthdatePicker
                date={date}
                onChangeDate={setDate}
              />
            </View>

            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="Address"
              placeholderTextColor={colors.textMuted}
              style={[styles.input, styles.multilineInput]}
              multiline
            />

            {formError ? (
              <Text style={styles.errorText}>{formError}</Text>
            ) : null}

            {errorMessage ? (
              <Text style={styles.errorText}>{errorMessage}</Text>
            ) : null}

            <Pressable
              disabled={loading || !fullName.trim() || !type.trim() || !date}
              onPress={submit}
              style={[
                styles.createButton,
                (loading || !fullName.trim() || !type.trim() || !date) &&
                  styles.createButtonDisabled,
              ]}
            >
              <Text style={styles.createButtonText}>
                {loading ? (submitLabel.startsWith("Save") ? "Saving..." : "Creating...") : submitLabel}
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>

      {/* ✅ TYPE DROPDOWN MODAL */}
      <Modal visible={typeOpen} transparent animationType="fade">
        <Pressable
          style={styles.typeBackdrop}
          onPress={() => setTypeOpen(false)}
        >
          <View style={styles.typeCard}>
            {TYPE_OPTIONS.map((item) => (
              <Pressable
                key={item}
                onPress={() => {
                  setType(item);
                  setTypeOpen(false);
                }}
                style={styles.typeOption}
              >
                <Text style={styles.typeText}>{item}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.68)",
    padding: 18,
    justifyContent: "center",
  },
  card: {
    maxHeight: "88%",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  title: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 20,
  },
  input: {
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontFamily: fontFamily.semibold,
    fontSize: 13,
    paddingHorizontal: 12,
    justifyContent: "center",
    marginBottom: 10,
  },
  multilineInput: {
    minHeight: 76,
    paddingTop: 12,
    textAlignVertical: "top",
  },
  errorText: {
    color: "#C83F56",
    fontFamily: fontFamily.bold,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 10,
  },
  createButton: {
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  createButtonDisabled: {
    opacity: 0.45,
  },
  createButtonText: {
    color: colors.textOnAccent,
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
  },

  // TYPE DROPDOWN
  typeBackdrop: {
    flex: 1,
    backgroundColor: "rgba(23, 32, 51, 0.18)",
    justifyContent: "center",
    padding: 20,
  },
  typeCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingVertical: 6,
  },
  typeOption: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  typeText: {
    color: colors.text,
    fontFamily: fontFamily.semibold,
    fontSize: 14,
  },
});
