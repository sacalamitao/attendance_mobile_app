import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import { formatDateForEventInput } from "../utils/eventDate";
import { colors } from "../../../shared/theme";

type PickerMode = "date" | "time";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface EventDateTimePickerProps {
  date: string;
  onChangeDate: (date: string) => void;
  onChangeTime?: (time: string) => void;
  showTime?: boolean;
  time?: string;
}

function buildTimeOptions() {
  const options: string[] = [];

  for (let hour = 6; hour <= 22; hour += 1) {
    options.push(`${String(hour).padStart(2, "0")}:00`);
    options.push(`${String(hour).padStart(2, "0")}:30`);
  }

  return options;
}

function parseLocalInputDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) {
    return null;
  }

  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date;
}

function getSelectedMonth(value: string) {
  if (!value) return new Date();

  const date = parseLocalInputDate(value);
  if (!date) return new Date();

  return date;
}

function buildCalendarRows(monthDate: Date) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const cells: Array<Date | null> = Array.from({ length: firstDay.getDay() }, () => null);

  for (let day = 1; day <= lastDay.getDate(); day += 1) {
    cells.push(new Date(year, month, day));
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return Array.from({ length: cells.length / 7 }, (_, rowIndex) => cells.slice(rowIndex * 7, rowIndex * 7 + 7));
}

function formatDateLabel(value: string) {
  if (!value) return "Select date";

  const date = parseLocalInputDate(value);
  if (!date) return "Select date";

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    weekday: "short",
  });
}

function formatTimeLabel(value: string) {
  if (!value) return "Select time";

  const date = new Date(`2026-01-01T${value}:00`);
  if (Number.isNaN(date.getTime())) return "Select time";

  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function getTimePeriodLabel(value: string) {
  const date = new Date(`2026-01-01T${value}:00`);
  const hour = date.getHours();

  if (hour < 12) return "AM";
  if (hour < 17) return "PM • Afternoon";
  return "PM • Evening";
}

export function EventDateTimePicker({
  date,
  time = "",
  onChangeDate,
  onChangeTime,
  showTime = true,
}: EventDateTimePickerProps) {
  const [pickerMode, setPickerMode] = React.useState<PickerMode | null>(null);
  const [visibleMonth, setVisibleMonth] = React.useState(() => getSelectedMonth(date));
  const timeOptions = React.useMemo(buildTimeOptions, []);
  const calendarRows = React.useMemo(() => buildCalendarRows(visibleMonth), [visibleMonth]);
  const monthTitle = visibleMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const todayValue = formatDateForEventInput(new Date());

  const closePicker = () => setPickerMode(null);

  React.useEffect(() => {
    if (pickerMode === "date") {
      setVisibleMonth(getSelectedMonth(date));
    }
  }, [date, pickerMode]);

  const moveMonth = (amount: number) => {
    setVisibleMonth((currentMonth) => new Date(currentMonth.getFullYear(), currentMonth.getMonth() + amount, 1));
  };

  return (
    <View style={styles.container}>
      <Pressable style={styles.selectionField} onPress={() => setPickerMode("date")}>
        <View style={styles.selectionIcon}>
          <MaterialIcons name="event" size={18} color={colors.accentText} />
        </View>
        <View style={styles.selectionCopy}>
          <Text style={styles.selectionLabel}>Date</Text>
          <Text style={[styles.selectionValue, !date && styles.selectionValueMuted]}>{formatDateLabel(date)}</Text>
        </View>
        <MaterialIcons name="expand-more" size={20} color={colors.textMuted} />
      </Pressable>

      {showTime ? (
        <Pressable style={styles.selectionField} onPress={() => setPickerMode("time")}>
          <View style={styles.selectionIcon}>
            <MaterialIcons name="schedule" size={18} color={colors.accentText} />
          </View>
          <View style={styles.selectionCopy}>
            <Text style={styles.selectionLabel}>Time</Text>
            <Text style={[styles.selectionValue, !time && styles.selectionValueMuted]}>{formatTimeLabel(time)}</Text>
          </View>
          <MaterialIcons name="expand-more" size={20} color={colors.textMuted} />
        </Pressable>
      ) : null}

      <Modal visible={pickerMode !== null} transparent animationType="fade" onRequestClose={closePicker}>
        <View style={styles.pickerBackdrop}>
          <View style={styles.pickerCard}>
            <View style={styles.pickerHeader}>
              <Text style={styles.pickerTitle}>{pickerMode === "date" ? "Select Date" : "Select Time"}</Text>
              <Pressable onPress={closePicker} hitSlop={8}>
                <MaterialIcons name="close" size={22} color={colors.text} />
              </Pressable>
            </View>

            {pickerMode === "date" ? (
              <View>
                <View style={styles.calendarHeader}>
                  <Pressable style={styles.calendarNavButton} onPress={() => moveMonth(-1)}>
                    <MaterialIcons name="chevron-left" size={22} color={colors.accentText} />
                  </Pressable>
                  <Text style={styles.calendarMonthTitle}>{monthTitle}</Text>
                  <Pressable style={styles.calendarNavButton} onPress={() => moveMonth(1)}>
                    <MaterialIcons name="chevron-right" size={22} color={colors.accentText} />
                  </Pressable>
                </View>

                <View style={styles.weekdayRow}>
                  {WEEKDAYS.map((weekday) => (
                    <Text key={weekday} style={styles.weekdayText}>
                      {weekday}
                    </Text>
                  ))}
                </View>

                <View style={styles.calendarGrid}>
                  {calendarRows.map((row, rowIndex) => (
                    <View key={`week-${rowIndex}`} style={styles.calendarWeekRow}>
                      {row.map((option, columnIndex) => {
                        if (!option) {
                          return <View key={`empty-${rowIndex}-${columnIndex}`} style={styles.calendarDayCell} />;
                        }

                        const value = formatDateForEventInput(option);
                        const active = value === date;
                        const isToday = value === todayValue;

                        return (
                          <Pressable
                            key={value}
                            onPress={() => {
                              onChangeDate(value);
                              closePicker();
                            }}
                            style={[
                              styles.calendarDayCell,
                              isToday && styles.calendarDayToday,
                              active && styles.calendarDayActive,
                            ]}
                          >
                            <Text
                              style={[
                                styles.calendarDayText,
                                isToday && styles.calendarDayTextToday,
                                active && styles.calendarDayTextActive,
                              ]}
                            >
                              {option.getDate()}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  ))}
                </View>
              </View>
            ) : (
              <ScrollView style={styles.pickerList} showsVerticalScrollIndicator={false}>
                {timeOptions.map((value) => {
                    const active = value === time;

                    return (
                      <Pressable
                        key={value}
                        onPress={() => {
                            onChangeTime?.(value);
                            closePicker();
                          }}
                        style={[styles.pickerOption, active && styles.pickerOptionActive]}
                      >
                        <Text style={[styles.pickerOptionTitle, active && styles.pickerOptionTitleActive]}>
                          {formatTimeLabel(value)}
                        </Text>
                        <Text style={styles.pickerOptionMeta}>{getTimePeriodLabel(value)}</Text>
                      </Pressable>
                    );
                  })}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
    marginBottom: 10,
  },
  selectionField: {
    minHeight: 54,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
  },
  selectionIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  selectionCopy: {
    flex: 1,
  },
  selectionLabel: {
    color: colors.textMuted,
    fontFamily: fontFamily.extraBold,
    fontSize: 9,
    textTransform: "uppercase",
  },
  selectionValue: {
    color: colors.text,
    fontFamily: fontFamily.bold,
    fontSize: 14,
    marginTop: 2,
  },
  selectionValueMuted: {
    color: colors.textMuted,
  },
  pickerBackdrop: {
    flex: 1,
    backgroundColor: "rgba(23, 32, 51, 0.18)",
    justifyContent: "center",
    padding: 18,
  },
  pickerCard: {
    maxHeight: "72%",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 16,
  },
  pickerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  pickerTitle: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 18,
  },
  pickerList: {
    maxHeight: 420,
  },
  calendarHeader: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  calendarNavButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  calendarMonthTitle: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 15,
  },
  weekdayRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  weekdayText: {
    flex: 1,
    color: colors.textMuted,
    fontFamily: fontFamily.extraBold,
    fontSize: 10,
    textAlign: "center",
  },
  calendarGrid: {
    gap: 4,
  },
  calendarWeekRow: {
    flexDirection: "row",
    gap: 4,
  },
  calendarDayCell: {
    flex: 1,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  calendarDayToday: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  calendarDayActive: {
    backgroundColor: colors.accent,
  },
  calendarDayText: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
  },
  calendarDayTextToday: {
    color: colors.textOnAccent,
  },
  calendarDayTextActive: {
    color: colors.textOnAccent,
  },
  pickerOption: {
    minHeight: 54,
    borderRadius: 12,
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: "center",
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  pickerOptionActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.border,
  },
  pickerOptionTitle: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 14,
  },
  pickerOptionTitleActive: {
    color: colors.textOnAccent,
  },
  pickerOptionMeta: {
    color: colors.textMuted,
    fontFamily: fontFamily.semibold,
    fontSize: 11,
    marginTop: 2,
  },
});
