import { useState } from "react";
import { Alert } from "react-native";
import { useMutation } from "@tanstack/react-query";
import { useAuthStore } from "../stores/authStore";
import { authService } from "../services/authService";

export function useAuth() {
  const apiBaseUrl = useAuthStore(state => state.apiBaseUrl);
  const login = useAuthStore(state => state.login);
  
  const [mode, setMode] = useState("select");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const googleMutation = useMutation({
    mutationFn: (idToken) => authService.loginWithGoogle(apiBaseUrl, idToken),
    onSuccess: (data) => login(data.token),
    onError: (e) => Alert.alert("Login failed", String(e))
  });

  const bypassMutation = useMutation({
    mutationFn: () => authService.devLogin(apiBaseUrl),
    onSuccess: (data) => login(data.token),
    onError: (e) => Alert.alert("Bypass failed", String(e))
  });

  const sendOtpMutation = useMutation({
    mutationFn: (phoneNum) => authService.sendOtp(apiBaseUrl, phoneNum),
    onSuccess: () => {
      setOtpSent(true);
      Alert.alert("Sent!", "Use test OTP 123456");
    },
    onError: (e) => Alert.alert("Failed", String(e))
  });

  const verifyOtpMutation = useMutation({
    mutationFn: () => authService.verifyOtp(apiBaseUrl, phone, otp),
    onSuccess: (data) => login(data.token),
    onError: (e) => Alert.alert("Invalid OTP", String(e))
  });

  const handleSendOtp = () => {
    if (!phone || phone.length < 5) return Alert.alert("Error", "Enter a valid phone number");
    sendOtpMutation.mutate(phone);
  };

  const resetMode = () => {
    setMode("select");
    setOtpSent(false);
  };

  const busy = googleMutation.isPending || bypassMutation.isPending || sendOtpMutation.isPending || verifyOtpMutation.isPending;

  return {
    busy,
    mode, setMode,
    phone, setPhone,
    otp, setOtp,
    otpSent,
    handleGoogleLogin: googleMutation.mutate,
    devBypassLogin: bypassMutation.mutate,
    handleSendOtp,
    handleVerifyOtp: verifyOtpMutation.mutate,
    resetMode,
  };
}
