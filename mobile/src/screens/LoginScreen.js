import React, { useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from "react-native";
import { TextInput } from "react-native-paper";
import * as Google from "expo-auth-session/providers/google";
import * as AuthSession from "expo-auth-session";
import Constants from "expo-constants";
import { FontAwesome5 } from "@expo/vector-icons";

import { useAuth } from "../hooks/useAuth";
import { theme } from "../constants/theme";

export function LoginScreen() {
  const {
    busy,
    mode,
    setMode,
    phone,
    setPhone,
    otp,
    setOtp,
    otpSent,
    handleGoogleLogin,
    devBypassLogin,
    handleSendOtp,
    handleVerifyOtp,
    resetMode,
  } = useAuth();

  const googleWebClientId = Constants.expoConfig?.extra?.googleWebClientId || process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || "";
  const [_request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: googleWebClientId,
    webClientId: googleWebClientId,
    redirectUri: AuthSession.makeRedirectUri({ useProxy: true }),
  });

  useEffect(() => {
    if (response?.type !== "success") return;
    const idToken = response.params?.id_token;
    if (!idToken) return;
    handleGoogleLogin(idToken);
  }, [response, handleGoogleLogin]);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoCircle}>
          <FontAwesome5 name="seedling" size={48} color={theme.colors.black} />
        </View>
        <Text style={styles.title}>Jobify</Text>
        <Text style={styles.subtitle}>Discover your dream role with Earth-grounded AI matching.</Text>

        <View style={styles.btnContainer}>
          {busy ? (
            <ActivityIndicator size="large" color={theme.colors.cherry} />
          ) : mode === "phone" ? (
            <View style={{ width: "100%" }}>
              {!otpSent ? (
                <>
                  <TextInput 
                    mode="outlined" 
                    label="Phone Number" 
                    placeholder="+91 9999999999" 
                    value={phone} 
                    onChangeText={setPhone} 
                    style={styles.input} 
                    outlineColor={theme.colors.iron} 
                    activeOutlineColor={theme.colors.cherry} 
                    textColor={theme.colors.petal} 
                    keyboardType="phone-pad" 
                  />
                  <TouchableOpacity style={styles.primaryBtn} onPress={handleSendOtp}>
                    <Text style={styles.primaryText}>Send Secure OTP</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <TextInput 
                    mode="outlined" 
                    label="Enter 6-digit OTP" 
                    placeholder="123456" 
                    value={otp} 
                    onChangeText={setOtp} 
                    style={styles.input} 
                    outlineColor={theme.colors.iron} 
                    activeOutlineColor={theme.colors.cherry} 
                    textColor={theme.colors.petal} 
                    keyboardType="number-pad" 
                    maxLength={6} 
                  />
                  <TouchableOpacity style={styles.primaryBtn} onPress={handleVerifyOtp}>
                    <Text style={styles.primaryText}>Log In</Text>
                  </TouchableOpacity>
                </>
              )}
              <TouchableOpacity style={styles.cancelBtn} onPress={resetMode}>
                <Text style={styles.devText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <TouchableOpacity style={styles.primaryBtn} onPress={() => setMode("phone")}>
                <FontAwesome5 name="mobile-alt" size={20} color={theme.colors.black} />
                <Text style={styles.primaryText}>Continue with Phone</Text>
              </TouchableOpacity>
              
              {googleWebClientId ? (
                <TouchableOpacity style={styles.secondaryBtn} onPress={() => promptAsync()}>
                  <FontAwesome5 name="google" size={20} color={theme.colors.black} />
                  <Text style={styles.primaryText}>Continue with Google</Text>
                </TouchableOpacity>
              ) : null}
              
              <TouchableOpacity style={styles.devBtn} onPress={devBypassLogin}>
                <FontAwesome5 name="code" size={18} color={theme.colors.ash} />
                <Text style={styles.devText}>Developer Bypass</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: theme.colors.black, 
    justifyContent: "center" 
  },
  content: { 
    padding: theme.spacing.xl, 
    alignItems: "center", 
    width: "100%" 
  },
  logoCircle: { 
    width: 100, 
    height: 100, 
    borderRadius: theme.radius.pill, 
    backgroundColor: theme.colors.ash, 
    alignItems: "center", 
    justifyContent: "center", 
    marginBottom: theme.spacing.lg, 
    shadowColor: theme.colors.ash, 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.3, 
    shadowRadius: 15, 
    elevation: 10 
  },
  title: { 
    ...theme.typography.display, 
    color: theme.colors.petal, 
    textAlign: "center", 
    marginBottom: theme.spacing.sm 
  },
  subtitle: { 
    ...theme.typography.body, 
    color: theme.colors.dust, 
    textAlign: "center", 
    marginBottom: 60, 
    paddingHorizontal: 20 
  },
  btnContainer: { 
    width: "100%", 
    gap: theme.spacing.md 
  },
  primaryBtn: { 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "center", 
    backgroundColor: theme.colors.cherry, 
    paddingVertical: theme.spacing.md, 
    borderRadius: theme.radius.xl, 
    marginBottom: theme.spacing.sm 
  },
  primaryText: { 
    ...theme.typography.button, 
    color: theme.colors.black, 
    marginLeft: theme.spacing.sm 
  },
  secondaryBtn: { 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "center", 
    backgroundColor: theme.colors.petal, 
    paddingVertical: theme.spacing.md, 
    borderRadius: theme.radius.xl 
  },
  devBtn: { 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "center", 
    backgroundColor: theme.colors.black2, 
    paddingVertical: theme.spacing.md, 
    borderRadius: theme.radius.xl, 
    borderWidth: 1, 
    borderColor: theme.colors.iron, 
    marginTop: theme.spacing.sm 
  },
  devText: { 
    ...theme.typography.button, 
    color: theme.colors.ash, 
    marginLeft: theme.spacing.sm 
  },
  cancelBtn: { 
    marginTop: theme.spacing.lg, 
    alignItems: "center" 
  },
  input: { 
    backgroundColor: theme.colors.black3, 
    marginBottom: theme.spacing.lg 
  },
});
