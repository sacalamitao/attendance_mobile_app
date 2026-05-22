import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import { colors } from "../../../shared/theme";
import { getEventDateFromInput } from "../utils/eventDate";
import { ConfirmCreateEventModal } from "./ConfirmCreateEventModal";
import { EventDateTimePicker } from "./EventDateTimePicker";
import type { EventItem } from "../store/eventsSlice";
import { formatDateForEventInput } from "../utils/eventDate";

interface CreateEventPayload {
  date: string;
  description?: string;
  location?: string;
  title: string;
}

interface CreateEventModalProps {
  errorMessage?: string | null;
  initialEvent?: EventItem | null;
  loading: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateEventPayload) => void;
  submitLabel?: string;
  title?: string;
  visible: boolean;
}

export function CreateEventModal({
  errorMessage,
  initialEvent,
  visible,
  loading,
  onClose,
  onSubmit,
  submitLabel = "Review Event",
  title: modalTitle = "Create Event",
}: CreateEventModalProps) {
  const [eventTitle, setEventTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [location, setLocation] = React.useState("");
  const [date, setDate] = React.useState("");
  const [time, setTime] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [pendingPayload, setPendingPayload] = React.useState<CreateEventPayload | null>(null);

  React.useEffect(() => {
    if (!visible) {
      setEventTitle("");
      setDescription("");
      setLocation("");
      setDate("");
      setTime("");
      setFormError(null);
      setPendingPayload(null);
      return;
    }

    if (initialEvent) {
      setEventTitle(initialEvent.title);
      setDescription(initialEvent.description ?? "");
      setLocation(initialEvent.location ?? "");

      const eventDate = new Date(initialEvent.date);
      if (!Number.isNaN(eventDate.getTime())) {
        setDate(formatDateForEventInput(eventDate));
        setTime(`${String(eventDate.getHours()).padStart(2, "0")}:${String(eventDate.getMinutes()).padStart(2, "0")}`);
      }
    }
  }, [visible, initialEvent]);

  const requestConfirmation = () => {
    const trimmedTitle = eventTitle.trim();
    if (!trimmedTitle || !date || !time) return;

    const eventDate = getEventDateFromInput(date, time);

    if (Number.isNaN(eventDate.getTime())) {
      setFormError("Enter a valid date and time.");
      return;
    }

    setFormError(null);
    setPendingPayload({
      title: trimmedTitle,
      description: description.trim() || undefined,
      location: location.trim() || undefined,
      date: eventDate.toISOString(),
    });
  };

  const confirmSubmit = () => {
    if (!pendingPayload) return;
    onSubmit(pendingPayload);
  };

  return (
    <>
      <Modal visible={visible && !pendingPayload} transparent animationType="fade" onRequestClose={onClose}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{modalTitle}</Text>
              <Pressable onPress={onClose} hitSlop={8}>
              <MaterialIcons name="close" size={22} color={colors.text} />
              </Pressable>
            </View>

            <TextInput
              value={eventTitle}
              onChangeText={setEventTitle}
              placeholder="Event title"
              placeholderTextColor={colors.textMuted}
              style={styles.modalInput}
            />
            <TextInput
              value={location}
              onChangeText={setLocation}
              placeholder="Location"
              placeholderTextColor={colors.textMuted}
              style={styles.modalInput}
            />
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Description"
              placeholderTextColor={colors.textMuted}
              style={styles.modalInput}
            />
            <EventDateTimePicker date={date} time={time} onChangeDate={setDate} onChangeTime={setTime} />

            {formError ? <Text style={styles.modalErrorText}>{formError}</Text> : null}

            <Pressable
              disabled={loading || !eventTitle.trim() || !date || !time}
              onPress={requestConfirmation}
              style={[styles.createButton, (loading || !eventTitle.trim() || !date || !time) && styles.createButtonDisabled]}
            >
              <Text style={styles.createButtonText}>{submitLabel}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <ConfirmCreateEventModal
        visible={Boolean(pendingPayload)}
        loading={loading}
        title={pendingPayload?.title ?? ""}
        description={pendingPayload?.description}
        location={pendingPayload?.location}
        date={pendingPayload?.date ?? ""}
        errorMessage={errorMessage}
        confirmLabel={initialEvent ? "Save" : "Create"}
        onCancel={() => setPendingPayload(null)}
        onConfirm={confirmSubmit}
      />
    </>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(23, 32, 51, 0.18)",
    padding: 18,
    justifyContent: "center",
  },
  modalCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 18,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  modalTitle: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 20,
  },
  modalInput: {
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontFamily: fontFamily.semibold,
    fontSize: 13,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  modalErrorText: {
    color: "#C83F56",
    fontFamily: fontFamily.bold,
    fontSize: 12,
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
});
