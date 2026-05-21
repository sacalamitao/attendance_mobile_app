import React from "react";
import { Platform, Pressable, Text, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";

interface Props {
  date: Date | null;
  onChangeDate: (date: Date) => void;
  showTime?: boolean;
}

export function ExpoBirthdatePicker({
  date,
  onChangeDate,
}: Props) {
  const [open, setOpen] = React.useState(false);

  return (
    <View>
      {/* Trigger */}
      <Pressable
        onPress={() => setOpen(true)}
        style={{
          height: 48,
          borderRadius: 10,
          backgroundColor: "#211F2D",
          justifyContent: "center",
          paddingHorizontal: 12,
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.05)",
        }}
      >
        <Text style={{ color: date ? "#F2EEF9" : "#777287" }}>
          {date
            ? date.toISOString().split("T")[0]
            : "Select Birthdate"}
        </Text>
      </Pressable>

      {/* Native Picker */}
      {open && (
        <DateTimePicker
          value={date ?? new Date()}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "calendar"}
          onChange={(event, selectedDate) => {
            setOpen(Platform.OS === "ios"); // iOS stays open until done

            if (selectedDate) {
              onChangeDate(selectedDate);
            }
          }}
          maximumDate={new Date()}
        />
      )}
    </View>
  );
}