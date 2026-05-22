import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { usePullToRefresh } from "../../../shared/hooks/usePullToRefresh";
import { selectAuthError, selectAuthLoading } from "../authSelectors";
import { AuthForm } from "../components/AuthForm";
import { AuthShell } from "../components/AuthShell";
import { clearAuthError } from "../store/authSlice";
import { loginThunk } from "../store/authThunks";
import { colors } from "../../../shared/theme";

interface LoginScreenProps {
  onSwitchToSignup: () => void;
}

export function LoginScreen({ onSwitchToSignup }: LoginScreenProps) {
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
    dispatch(loginThunk({ email: email.trim(), password }));
  };

  return (
    <AuthShell
      title="JIL attendance"
      subtitle="Sign in to your account"
      refreshing={refreshing}
      onRefresh={onRefresh}
    >
      <AuthForm
        email={email}
        password={password}
        loading={loading}
        submitLabel="Sign In"
        error={error}
        onChangeEmail={setEmail}
        onChangePassword={setPassword}
        onSubmit={onSubmit}
      />

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>Don&apos;t have an account?</Text>
        <Pressable onPress={onSwitchToSignup}>
          <Text style={styles.footerAction}>Create Account</Text>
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
