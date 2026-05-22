import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import type { EventItem } from "../store/eventsSlice";
import { getEventSuggestionLabel } from "../utils/eventDate";
import { EVENT_FILTERS, EventFilter, getEventFilter } from "../utils/eventFilters";
import { colors } from "../../../shared/theme";

interface EventSearchProps {
  eventCounts: Record<EventFilter, number>;
  onSelectEvent: (event: EventItem) => void;
  onSelectFilter: (filter: EventFilter) => void;
  query: string;
  searchFocused: boolean;
  searchSuggestions: EventItem[];
  setQuery: (query: string) => void;
  setSearchFocused: (focused: boolean) => void;
  totalEvents: number;
}

export function EventSearch({
  eventCounts,
  onSelectEvent,
  onSelectFilter,
  query,
  searchFocused,
  searchSuggestions,
  setQuery,
  setSearchFocused,
  totalEvents,
}: EventSearchProps) {
  const showSearchSuggestions = searchFocused && (searchSuggestions.length > 0 || totalEvents > 0);

  return (
    <>
      <View style={styles.searchBox}>
        <MaterialIcons name="search" size={20} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onFocus={() => setSearchFocused(true)}
          placeholder="Search events..."
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
        />
        {query.trim() ? (
          <Pressable onPress={() => setQuery("")} hitSlop={8}>
            <MaterialIcons name="close" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {showSearchSuggestions ? (
        <View style={styles.searchSuggestions}>
          <View style={styles.suggestionHeader}>
            <Text style={styles.suggestionTitle}>Suggestions</Text>
            <Pressable onPress={() => setSearchFocused(false)}>
              <Text style={styles.suggestionDismiss}>DONE</Text>
            </Pressable>
          </View>

          <View style={styles.suggestionChipsRow}>
            {EVENT_FILTERS.filter((filter) => eventCounts[filter] > 0).map((filter) => (
              <Pressable key={filter} onPress={() => onSelectFilter(filter)} style={styles.suggestionChip}>
                <Text style={styles.suggestionChipText}>
                  {filter} {eventCounts[filter]}
                </Text>
              </Pressable>
            ))}
          </View>

          {searchSuggestions.map((event) => (
            <Pressable key={event.id} onPress={() => onSelectEvent(event)} style={styles.suggestionItem}>
              <View style={styles.suggestionIcon}>
                <MaterialIcons name="event" size={16} color={colors.accentText} />
              </View>
              <View style={styles.suggestionCopy}>
                <Text numberOfLines={1} style={styles.suggestionItemTitle}>
                  {event.title}
                </Text>
                <Text numberOfLines={1} style={styles.suggestionItemMeta}>
                  {event.location ?? event.description ?? getEventSuggestionLabel(event)}
                </Text>
              </View>
              <Text style={styles.suggestionItemStatus}>{getEventFilter(event)}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  searchBox: {
    height: 54,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    marginTop: 22,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontFamily: fontFamily.semibold,
    fontSize: 13,
    paddingVertical: 0,
  },
  searchSuggestions: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 12,
    marginTop: 10,
    gap: 10,
  },
  suggestionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  suggestionTitle: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 12,
  },
  suggestionDismiss: {
    color: colors.accentText,
    fontFamily: fontFamily.extraBold,
    fontSize: 9,
  },
  suggestionChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  suggestionChip: {
    minHeight: 26,
    borderRadius: 13,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  suggestionChipText: {
    color: colors.accentText,
    fontFamily: fontFamily.extraBold,
    fontSize: 10,
  },
  suggestionItem: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: colors.surfaceSoft,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 10,
  },
  suggestionIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  suggestionCopy: {
    flex: 1,
  },
  suggestionItemTitle: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 12,
  },
  suggestionItemMeta: {
    color: colors.textMuted,
    fontFamily: fontFamily.semibold,
    fontSize: 10,
    marginTop: 2,
  },
  suggestionItemStatus: {
    color: colors.accentText,
    fontFamily: fontFamily.extraBold,
    fontSize: 9,
  },
});
