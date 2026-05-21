import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";

import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { fontFamily } from "../../../shared/constants/typography";
import { usePullToRefresh } from "../../../shared/hooks/usePullToRefresh";
import { selectAuthSession } from "../authSelectors";
import { selectProfile } from "../authSelectors";
import { ProfileActionRow } from "../components/ProfileActionRow";
import { ProfileHeader } from "../components/ProfileHeader";
import { ProfileStatGrid } from "../components/ProfileStatGrid";
import { fetchProfileThunk, hydrateSessionThunk, logoutThunk } from "../store/authThunks";
import { selectEvents } from "../../events/eventsSelectors";
import { selectActivityAttendees, selectRegisteredAttendees } from "../../attendance/attendanceSelectors";

export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const session = useAppSelector(selectAuthSession);
  const profile = useAppSelector(selectProfile);
  const events = useAppSelector(selectEvents);
  const registeredAttendees = useAppSelector(selectRegisteredAttendees);
  const activityAttendees = useAppSelector(selectActivityAttendees);
  const refreshAll = React.useCallback(async () => {
    await dispatch(hydrateSessionThunk()).unwrap();
    await dispatch(fetchProfileThunk()).unwrap();
  }, [dispatch]);
  const { refreshing, onRefresh } = usePullToRefresh(refreshAll);

  React.useEffect(() => {
    dispatch(fetchProfileThunk());
  }, [dispatch]);

  const stats = React.useMemo(
    () => [
      { icon: "event-available" as const, label: "Events Managed", value: String(events.length) },
      { icon: "groups" as const, label: "Attendees", value: String(registeredAttendees.length) },
      { icon: "qr-code-scanner" as const, label: "Today", value: String(activityAttendees.filter((item) => new Date(item.checkedInAt ?? item.createdAt ?? "").toDateString() === new Date().toDateString()).length) },
    ],
    [activityAttendees, events.length, registeredAttendees.length]
  );

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#C9C2FF"
          colors={["#615BFF"]}
          progressBackgroundColor="#181824"
        />
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Profile</Text>
          <Text style={styles.subtitle}>Manage your account and access.</Text>
        </View>
        <View style={styles.headerIcon}>
          <MaterialIcons name="person" size={22} color="#C9C2FF" />
        </View>
      </View>

      <ProfileHeader session={session} profile={profile} />
      <ProfileStatGrid stats={stats} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <ProfileActionRow icon="mail-outline" label="Email" value={session?.email ?? "Not signed in"} />
        <ProfileActionRow icon="admin-panel-settings" label="Role" value={session?.role ?? "viewer"} />
        <ProfileActionRow icon="lock-outline" label="Security" value="Active" />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Session</Text>
        <ProfileActionRow destructive icon="logout" label="Sign Out" onPress={() => dispatch(logoutThunk())} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: "#0E0D16",
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 96,
  },
  headerRow: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    color: "#F0EDF8",
    fontFamily: fontFamily.extraBold,
    fontSize: 24,
  },
  subtitle: {
    color: "#A9A4B7",
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    marginTop: 2,
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#1B1A26",
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  section: {
    gap: 10,
    marginTop: 20,
  },
  sectionTitle: {
    color: "#D9D4E6",
    fontFamily: fontFamily.extraBold,
    fontSize: 14,
    marginBottom: 2,
  },
});
