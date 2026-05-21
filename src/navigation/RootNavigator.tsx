import React from "react";
import { ActivityIndicator, StyleSheet, Text } from "react-native";

import { useAppDispatch, useAppSelector } from "../app/hooks";
import { selectAuthLoading, selectIsAuthenticated } from "../features/auth/authSelectors";
import { SafeScreen } from "../shared/components/SafeScreen";
import { AuthNavigator } from "./AuthNavigator";
import { MainNavigator } from "./MainNavigator";
import { hydrateSessionThunk } from "../features/auth/store/authThunks";

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const loading = useAppSelector(selectAuthLoading);

  React.useEffect(() => {
    dispatch(hydrateSessionThunk());
  }, [dispatch]);

  if (loading && !isAuthenticated) {
    return (
      <SafeScreen contentStyle={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#7C85FF" />
        <Text style={styles.loadingText}>Preparing secure workspace…</Text>
      </SafeScreen>
    );
  }

  if (!isAuthenticated) {
    return <AuthNavigator />;
  }

  return <MainNavigator />;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
  },
  loadingText: {
    color: "#C8CEEE",
    fontSize: 15,
  },
});
