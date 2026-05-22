import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { colors } from "../../../shared/theme";

interface AuthFormProps {
  email: string;
  password: string;
  loading: boolean;
  submitLabel: string;
  error?: string | null;
  onChangeEmail: (value: string) => void;
  onChangePassword: (value: string) => void;
  onSubmit: () => void;
}

export function AuthForm({
  email,
  password,
  loading,
  submitLabel,
  error,
  onChangeEmail,
  onChangePassword,
  onSubmit,
}: AuthFormProps) {
  const [showPassword, setShowPassword] = React.useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Email Address</Text>
      <TextInput
        value={email}
        onChangeText={onChangeEmail}
        style={styles.input}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholder="name@company.com"
        placeholderTextColor={colors.textMuted}
      />

      <Text style={styles.label}>Password</Text>
      <View style={styles.passwordRow}>
        <TextInput
          value={password}
          onChangeText={onChangePassword}
          secureTextEntry={!showPassword}
          style={[styles.input, styles.passwordInput]}
          autoCapitalize="none"
          placeholder="••••••••"
          placeholderTextColor={colors.textMuted}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={showPassword ? "Hide password" : "Show password"}
          onPress={() => setShowPassword((value) => !value)}
          style={styles.passwordToggle}
          hitSlop={8}
        >
          <MaterialIcons name={showPassword ? "visibility-off" : "visibility"} size={20} color={colors.textMuted} />
        </Pressable>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable style={styles.button} onPress={onSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color={colors.textOnAccent} /> : <Text style={styles.buttonText}>{submitLabel}</Text>}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  label: {
    color: colors.textSoft,
    fontSize: 14,
    fontWeight: "600",
    marginTop: 4,
  },
  input: {
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 14,
    color: colors.text,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
  },
  passwordRow: {
    position: "relative",
    justifyContent: "center",
  },
  passwordInput: {
    paddingRight: 48,
  },
  passwordToggle: {
    position: "absolute",
    right: 14,
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  error: {
    color: "#9F4D56",
    marginTop: 6,
  },
  button: {
    marginTop: 12,
    backgroundColor: colors.accent,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
  },
  buttonText: {
    color: colors.textOnAccent,
    fontSize: 18,
    fontWeight: "700",
  },
});
