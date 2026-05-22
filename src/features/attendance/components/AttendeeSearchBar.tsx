import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import { colors } from "../../../shared/theme";

interface AttendeeSearchBarProps {
  onChangeQuery: (query: string) => void;
  onToggleFilters: () => void;
  query: string;
}

export function AttendeeSearchBar({ onChangeQuery, onToggleFilters, query }: AttendeeSearchBarProps) {
  return (
    <View style={styles.row}>
      <View style={styles.searchBox}>
        <MaterialIcons name="search" size={20} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={onChangeQuery}
          placeholder="Find attendees..."
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
        />
        {query.trim() ? (
          <Pressable onPress={() => onChangeQuery("")} hitSlop={8}>
            <MaterialIcons name="close" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      <Pressable accessibilityRole="button" onPress={onToggleFilters} style={styles.filterButton}>
        <MaterialIcons name="filter-list" size={20} color={colors.accentText} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 22,
  },
  searchBox: {
    flex: 1,
    height: 54,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontFamily: fontFamily.semibold,
    fontSize: 13,
    paddingVertical: 0,
  },
  filterButton: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
});
