import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import type { RegisteredAttendee } from "../../attendance/types";
import { colors } from "../../../shared/theme";

interface EventManualAttendeeSearchProps {
  attendees: RegisteredAttendee[];
  disabled?: boolean;
  eventAttendeeIds: string[];
  onAddAttendees: (attendees: RegisteredAttendee[]) => Promise<void> | void;
  onCreateNew: () => void;
}

export function EventManualAttendeeSearch({
  attendees,
  disabled,
  eventAttendeeIds,
  onAddAttendees,
  onCreateNew,
}: EventManualAttendeeSearchProps) {
  const [query, setQuery] = React.useState("");
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);

  const eventAttendeeIdSet = React.useMemo(() => {
    return new Set(eventAttendeeIds.map(String));
  }, [eventAttendeeIds]);

  React.useEffect(() => {
    setSelectedIds((ids) => ids.filter((id) => !eventAttendeeIdSet.has(id)));
  }, [eventAttendeeIdSet]);

  const filteredAttendees = React.useMemo(() => {
    const searchQuery = query.trim().toLowerCase();

    if (!searchQuery) {
      return [];
    }

    return attendees.filter((attendee) => {
      return `${attendee.fullName} ${attendee.email ?? ""} ${attendee.phone ?? ""} ${attendee.type ?? ""}`
        .toLowerCase()
        .includes(searchQuery);
    });
  }, [attendees, query]);

  const selectedAttendees = React.useMemo(() => {
    const selectedIdSet = new Set(selectedIds);
    return attendees.filter((attendee) => selectedIdSet.has(attendee.id));
  }, [attendees, selectedIds]);

  const toggleSelected = (attendee: RegisteredAttendee) => {
    if (disabled || eventAttendeeIdSet.has(attendee.id)) return;

    setSelectedIds((ids) => {
      if (ids.includes(attendee.id)) {
        return ids.filter((id) => id !== attendee.id);
      }

      return [...ids, attendee.id];
    });
  };

  const submitSelected = async () => {
    if (selectedAttendees.length === 0) return;
    await onAddAttendees(selectedAttendees);
    setSelectedIds([]);
    setQuery("");
  };

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Manual lookup</Text>
          <Text style={styles.subtitle}>
            Search the registered attendee master list.
          </Text>
        </View>

        <Pressable
          disabled={disabled}
          onPress={onCreateNew}
          style={styles.newButton}
        >
          <MaterialIcons
            name="person-add-alt-1"
            size={17}
            color={colors.accentText}
          />
        </Pressable>
      </View>

      <View style={styles.searchBox}>
        <MaterialIcons name="search" size={19} color={colors.textMuted} />

        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search by name, type, email..."
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
        />

        {query.trim() ? (
          <Pressable onPress={() => setQuery("")} hitSlop={8}>
            <MaterialIcons name="close" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.results}>
        {!query.trim() ? (
          <View style={styles.emptyPrompt}>
            <MaterialIcons name="manage-search" size={20} color={colors.textMuted} />
            <Text style={styles.emptyPromptText}>Type to search the attendee master list.</Text>
          </View>
        ) : null}

        {filteredAttendees.map((attendee) => {
          const alreadyAdded = eventAttendeeIdSet.has(attendee.id);
          const selected = selectedIds.includes(attendee.id);

          return (
            <Pressable
              key={attendee.id}
              disabled={disabled || alreadyAdded}
              onPress={() => toggleSelected(attendee)}
              style={[
                styles.resultRow,
                alreadyAdded && styles.resultRowDisabled,
                selected && styles.resultRowSelected,
              ]}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarInitials}>
                  {getInitials(attendee.fullName)}
                </Text>
              </View>

              <View style={styles.resultCopy}>
                <Text numberOfLines={1} style={styles.resultName}>
                  {attendee.fullName}
                </Text>

                <Text numberOfLines={1} style={styles.resultMeta}>
                  {attendee.type ?? "Registered"}{" "}
                  {alreadyAdded ? "• Added" : selected ? "• Selected" : ""}
                </Text>
              </View>

              <View
                style={[
                  styles.addButton,
                  alreadyAdded && styles.addButtonDisabled,
                  selected && styles.addButtonSelected,
                ]}
              >
                <MaterialIcons
                  name={alreadyAdded || selected ? "check" : "add"}
                  size={19}
                  color={alreadyAdded || selected ? colors.accentText : colors.textOnAccent}
                />
              </View>
            </Pressable>
          );
        })}

        {query.trim() && filteredAttendees.length === 0 ? (
          <View style={styles.emptyPrompt}>
            <MaterialIcons name="person-search" size={20} color={colors.textMuted} />
            <Text style={styles.emptyPromptText}>No matching attendee found.</Text>
          </View>
        ) : null}
      </View>

      {selectedAttendees.length > 0 ? (
        <Pressable disabled={disabled} onPress={submitSelected} style={styles.bulkAddButton}>
          <Text style={styles.bulkAddButtonText}>Add selected ({selectedAttendees.length})</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function getInitials(value: string) {
  const parts = value
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
  }

  return value.trim().slice(0, 2).toUpperCase() || "AT";
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginTop: 14,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },

  title: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 15,
  },

  subtitle: {
    color: colors.textMuted,
    fontFamily: fontFamily.semibold,
    fontSize: 11,
    marginTop: 3,
  },

  newButton: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },

  searchBox: {
    height: 46,
    borderRadius: 13,
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 12,
    marginTop: 12,
  },

  searchInput: {
    flex: 1,
    color: colors.text,
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    paddingVertical: 0,
  },

  results: {
    gap: 8,
    marginTop: 10,
  },

  resultRow: {
    minHeight: 58,
    borderRadius: 13,
    backgroundColor: colors.surfaceSoft,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 10,
  },

  resultRowDisabled: {
    opacity: 0.62,
  },

  resultRowSelected: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.accentSoft,
  },

  avatar: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarInitials: {
    color: colors.accentText,
    fontFamily: fontFamily.extraBold,
    fontSize: 12,
  },

  resultCopy: {
    flex: 1,
  },

  resultName: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
  },

  resultMeta: {
    color: colors.textSoft,
    fontFamily: fontFamily.semibold,
    fontSize: 10,
    marginTop: 2,
  },

  addButton: {
    width: 32,
    height: 32,
    borderRadius: 11,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },

  addButtonDisabled: {
    backgroundColor: colors.successSoft,
  },

  addButtonSelected: {
    backgroundColor: colors.successSoft,
  },

  emptyPrompt: {
    minHeight: 46,
    borderRadius: 13,
    backgroundColor: colors.surfaceSoft,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 11,
  },

  emptyPromptText: {
    flex: 1,
    color: colors.textMuted,
    fontFamily: fontFamily.semibold,
    fontSize: 11,
  },

  bulkAddButton: {
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },

  bulkAddButtonText: {
    color: colors.textOnAccent,
    fontFamily: fontFamily.extraBold,
    fontSize: 12,
  },
});
