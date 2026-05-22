import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AttendeesScreen } from "../features/attendance/screens/AttendeesScreen";
import { ProfileScreen } from "../features/auth/screens/ProfileScreen";
import { DashboardScreen } from "../features/dashboard/screens/DashboardScreen";
import { EventsScreen } from "../features/events/screens/EventsScreen";
import { SafeScreen } from "../shared/components/SafeScreen";
import { fontFamily } from "../shared/constants/typography";
import { colors } from "../shared/theme";

type MainTabKey = "Home" | "Events" | "Attendees" | "Profile";
type DashboardAction = "createEvent" | "addAttendee" | "scanQr" | "reports" | null;

const TABS: MainTabKey[] = ["Home", "Events", "Attendees", "Profile"];
const TAB_SLOT_WIDTH = 94;
const ACTIVE_PILL_WIDTH = 104;
const TAB_BAR_PADDING = 6;
const TAB_BAR_WIDTH = TAB_SLOT_WIDTH * TABS.length + TAB_BAR_PADDING * 2;

const TAB_ICONS: Record<MainTabKey, React.ComponentProps<typeof MaterialIcons>["name"]> = {
  Home: "home",
  Events: "event",
  Attendees: "groups",
  Profile: "person",
};

function TabIcon({ tab, active }: { tab: MainTabKey; active: boolean }) {
  const iconColor = active ? colors.text : colors.textMuted;

  return <MaterialIcons name={TAB_ICONS[tab]} size={22} color={iconColor} />;
}

export function MainNavigator() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = React.useState<MainTabKey>("Home");
  const [dashboardAction, setDashboardAction] = React.useState<DashboardAction>(null);
  const [dashboardEventId, setDashboardEventId] = React.useState<string | null>(null);
  const activeIndex = TABS.indexOf(activeTab);
  const indicatorPosition = React.useRef(new Animated.Value(activeIndex)).current;

  React.useEffect(() => {
    Animated.spring(indicatorPosition, {
      toValue: activeIndex,
      useNativeDriver: true,
      damping: 18,
      stiffness: 230,
      mass: 0.8,
    }).start();
  }, [activeIndex, indicatorPosition]);

  const indicatorTranslateX = indicatorPosition.interpolate({
    inputRange: TABS.map((_, index) => index),
    outputRange: TABS.map((_, index) => {
      const centeredPillLeft = TAB_BAR_PADDING + index * TAB_SLOT_WIDTH + (TAB_SLOT_WIDTH - ACTIVE_PILL_WIDTH) / 2;
      return Math.max(TAB_BAR_PADDING, Math.min(TAB_BAR_WIDTH - TAB_BAR_PADDING - ACTIVE_PILL_WIDTH, centeredPillLeft));
    }),
  });

  return (
    <SafeScreen edges={["top", "left", "right"]} keyboardAware={false} style={styles.container}>
      <View style={styles.content}>
        {activeTab === "Home" && (
          <DashboardScreen
            onOpenEvent={(eventId) => {
              setDashboardEventId(eventId);
              setActiveTab("Events");
            }}
            onQuickAction={(action) => {
              setDashboardAction(action);
              if (action === "addAttendee") {
                setActiveTab("Attendees");
              } else {
                setActiveTab("Events");
              }
            }}
          />
        )}
        {activeTab === "Events" && (
          <EventsScreen
            dashboardAction={dashboardAction}
            dashboardEventId={dashboardEventId}
            onConsumeDashboardAction={() => setDashboardAction(null)}
            onConsumeDashboardEventId={() => setDashboardEventId(null)}
          />
        )}
        {activeTab === "Attendees" && (
          <AttendeesScreen dashboardAction={dashboardAction} onConsumeDashboardAction={() => setDashboardAction(null)} />
        )}
        {activeTab === "Profile" && <ProfileScreen />}
      </View>

      <View style={[styles.tabBarOuter, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.tabBarInner}>
          <Animated.View
            pointerEvents="none"
            style={[styles.activePill, { transform: [{ translateX: indicatorTranslateX }] }]}
          >
            <TabIcon tab={activeTab} active />
            <Text style={styles.activePillText}>{activeTab}</Text>
          </Animated.View>

          {TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => setActiveTab(tab)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                hitSlop={8}
                style={styles.tabItem}
              >
                <View style={[styles.inactiveIcon, active && styles.activeIconPlaceholder]}>
                  <TabIcon tab={tab} active={false} />
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  content: {
    flex: 1,
    alignItems: "stretch",
  },
  tabBarOuter: {
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: colors.appBackground,
    alignItems: "center",
  },
  tabBarInner: {
    width: TAB_BAR_WIDTH,
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
    paddingHorizontal: TAB_BAR_PADDING,
    overflow: "hidden",
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.38,
    shadowRadius: 18,
    elevation: 14,
  },
  tabItem: {
    width: TAB_SLOT_WIDTH,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  activePill: {
    position: "absolute",
    top: 5,
    left: 0,
    width: ACTIVE_PILL_WIDTH,
    height: 38,
    borderRadius: 20,
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 3,
  },
  activePillText: {
    color: colors.text,
    fontFamily: fontFamily.bold,
    fontSize: 12,
    letterSpacing: 0,
  },
  inactiveIcon: {
    opacity: 1,
  },
  activeIconPlaceholder: {
    opacity: 0,
  },
});
