import React from "react";

import { LoginScreen } from "../features/auth/screens/LoginScreen";
import { SignupScreen } from "../features/auth/screens/SignupScreen";

export function AuthNavigator() {
  const [screen, setScreen] = React.useState<"Login" | "Signup">("Login");

  if (screen === "Signup") {
    return <SignupScreen onSwitchToLogin={() => setScreen("Login")} />;
  }

  return <LoginScreen onSwitchToSignup={() => setScreen("Signup")} />;
}

