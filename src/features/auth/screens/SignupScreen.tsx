import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { usePullToRefresh } from "../../../shared/hooks/usePullToRefresh";
import { selectAuthError, selectAuthLoading } from "../authSelectors";
import { AuthForm } from "../components/AuthForm";
import { AuthShell } from "../components/AuthShell";
import { clearAuthError } from "../store/authSlice";
import { signupThunk } from "../store/authThunks";
import { colors } from "../../../shared/theme";

interface SignupScreenProps {
  onSwitchToLogin: () => void;
}

export function SignupScreen({ onSwitchToLogin }: SignupScreenProps) {
  const dispatch = useAppDispatch();
  const loading = useAppSelector(selectAuthLoading);
  const error = useAppSelector(selectAuthError);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const refreshSession = React.useCallback(() => {
    dispatch(clearAuthError());
  }, [dispatch]);
  const { refreshing, onRefresh } = usePullToRefresh(refreshSession);

  const onSubmit = () => {
    dispatch(clearAuthError());
    dispatch(signupThunk({ email: email.trim(), password }));
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Create and ask the admin to approve your account"
      refreshing={refreshing}
      onRefresh={onRefresh}
    >
      <AuthForm
        email={email}
        password={password}
        loading={loading}
        submitLabel="Create Account"
        error={error}
        onChangeEmail={setEmail}
        onChangePassword={setPassword}
        onSubmit={onSubmit}
      />

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>Already registered?</Text>
        <Pressable onPress={onSwitchToLogin}>
          <Text style={styles.footerAction}>Back to Sign In</Text>
        </Pressable>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  footerRow: {
    marginTop: 6,
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  footerText: {
    color: colors.textSoft,
    fontSize: 14,
  },
  footerAction: {
    color: colors.accentText,
    fontSize: 14,
    fontWeight: "700",
  },
});
