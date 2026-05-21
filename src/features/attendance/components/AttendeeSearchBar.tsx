import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";

interface AttendeeSearchBarProps {
  onChangeQuery: (query: string) => void;
  onToggleFilters: () => void;
  query: string;
}

export function AttendeeSearchBar({ onChangeQuery, onToggleFilters, query }: AttendeeSearchBarProps) {
  return (
    <View style={styles.row}>
      <View style={styles.searchBox}>
        <MaterialIcons name="search" size={20} color="#8E899E" />
        <TextInput
          value={query}
          onChangeText={onChangeQuery}
          placeholder="Find attendees..."
          placeholderTextColor="#777287"
          style={styles.searchInput}
        />
        {query.trim() ? (
          <Pressable onPress={() => onChangeQuery("")} hitSlop={8}>
            <MaterialIcons name="close" size={18} color="#8E899E" />
          </Pressable>
        ) : null}
      </View>

      <Pressable accessibilityRole="button" onPress={onToggleFilters} style={styles.filterButton}>
        <MaterialIcons name="filter-list" size={20} color="#C9C2FF" />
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
    backgroundColor: "#1A1823",
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.1)",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    color: "#F2EEF9",
    fontFamily: fontFamily.semibold,
    fontSize: 13,
    paddingVertical: 0,
  },
  filterButton: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#1B1A26",
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
});
