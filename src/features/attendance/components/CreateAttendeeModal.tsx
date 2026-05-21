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
              <MaterialIcons name="close" size={22} color="#D7D3E8" />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Full name"
              placeholderTextColor="#777287"
              style={styles.input}
            />

            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              placeholderTextColor="#777287"
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />

            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="Phone"
              placeholderTextColor="#777287"
              keyboardType="phone-pad"
              style={styles.input}
            />

            {/* ✅ TYPE SELECT */}
            <Pressable onPress={() => setTypeOpen(true)} style={styles.input}>
              <Text style={{ color: type ? "#F2EEF9" : "#777287" }}>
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
              placeholderTextColor="#777287"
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
    borderColor: "rgba(201,194,255,0.16)",
    backgroundColor: "#181824",
    padding: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  title: {
    color: "#F0EDF8",
    fontFamily: fontFamily.extraBold,
    fontSize: 20,
  },
  input: {
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: "#211F2D",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    color: "#F2EEF9",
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
    color: "#FFAD89",
    fontFamily: fontFamily.bold,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 10,
  },
  createButton: {
    height: 48,
    borderRadius: 12,
    backgroundColor: "#615BFF",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  createButtonDisabled: {
    opacity: 0.45,
  },
  createButtonText: {
    color: "#FFFFFF",
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
  },

  // TYPE DROPDOWN
  typeBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    padding: 20,
  },
  typeCard: {
    backgroundColor: "#181824",
    borderRadius: 12,
    paddingVertical: 6,
  },
  typeOption: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  typeText: {
    color: "#F2EEF9",
    fontFamily: fontFamily.semibold,
    fontSize: 14,
  },
});
