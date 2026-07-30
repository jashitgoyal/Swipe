import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, ActivityIndicator } from "react-native";
import { TextInput, Button, Surface } from "react-native-paper";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../stores/authStore";
import { apiRequest } from "../api";
import { FontAwesome5 } from "@expo/vector-icons";
import { theme } from "../constants/theme";

export function ProfileScreen() {
  const token = useAuthStore(state => state.token);
  const apiBaseUrl = useAuthStore(state => state.apiBaseUrl);
  const logout = useAuthStore(state => state.logout);
  const queryClient = useQueryClient();

  const [role, setRole] = useState("");
  const [experience, setExperience] = useState("");
  const [location, setLocation] = useState("");
  const [skillsText, setSkillsText] = useState("");

  const { data: profile, isLoading } = useQuery({
    queryKey: ["user", "profile"],
    queryFn: async () => {
      const data = await apiRequest(apiBaseUrl, "/profile", { token });
      return data || {};
    },
    enabled: !!token,
  });

  useEffect(() => {
    if (profile) {
      if (profile.role) setRole(profile.role);
      if (profile.experience_level) setExperience(String(profile.experience_level));
      if (profile.location) setLocation(profile.location);
      if (Array.isArray(profile.skills)) setSkillsText(profile.skills.join(", "));
    }
  }, [profile]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const skills = skillsText.split(",").map((s) => s.trim()).filter(Boolean);
      return apiRequest(apiBaseUrl, "/profile", {
        method: "POST",
        token,
        body: { 
          role: role || undefined, 
          experience_level: experience || undefined, 
          location: location || undefined, 
          skills: skills.length ? skills : undefined 
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user", "profile"] });
      queryClient.invalidateQueries({ queryKey: ["jobs", "feed"] });
      Alert.alert("Success", "Profile updated. Your feed AI matches have been refreshed!");
    },
    onError: (e) => {
      Alert.alert("Save Failed", e.message || String(e));
    }
  });

  if (isLoading && !profile) {
     return (
       <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
         <ActivityIndicator size="large" color={theme.colors.cherry} />
       </View>
     );
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Profile</Text>
          <Button mode="text" textColor={theme.colors.cherry} onPress={logout} labelStyle={styles.logoutLabel}>Logout</Button>
        </View>

        <Surface style={styles.surface} elevation={0}>
          <View style={styles.strengthBox}>
            <FontAwesome5 name="seedling" size={24} color={theme.colors.ash} />
            <View style={styles.strengthText}>
              <Text style={styles.strengthTitle}>Profile Strength</Text>
              <Text style={styles.strengthScore}>{profile?.profile_strength || 0}% Built</Text>
            </View>
          </View>
        </Surface>

        <Text style={styles.sectionLabel}>Target Job Title</Text>
        <TextInput mode="outlined" value={role} onChangeText={setRole} placeholder="e.g. Senior Frontend Engineer" style={styles.input} outlineColor={theme.colors.iron} activeOutlineColor={theme.colors.cherry} textColor={theme.colors.petal} placeholderTextColor={theme.colors.iron} />

        <Text style={styles.sectionLabel}>Experience (Years)</Text>
        <TextInput mode="outlined" value={experience} onChangeText={setExperience} placeholder="e.g. 2-5" style={styles.input} outlineColor={theme.colors.iron} activeOutlineColor={theme.colors.cherry} textColor={theme.colors.petal} placeholderTextColor={theme.colors.iron} keyboardType="numeric" />

        <Text style={styles.sectionLabel}>Location</Text>
        <TextInput mode="outlined" value={location} onChangeText={setLocation} placeholder="e.g. Bangalore, Remote" style={styles.input} outlineColor={theme.colors.iron} activeOutlineColor={theme.colors.cherry} textColor={theme.colors.petal} placeholderTextColor={theme.colors.iron} />

        <Text style={styles.sectionLabel}>Top Skills</Text>
        <TextInput mode="outlined" multiline value={skillsText} onChangeText={setSkillsText} placeholder="React, Node.js, GraphQL, AWS..." style={[styles.input, styles.textArea]} outlineColor={theme.colors.iron} activeOutlineColor={theme.colors.cherry} textColor={theme.colors.petal} placeholderTextColor={theme.colors.iron} />

        <Button mode="contained" onPress={() => saveMutation.mutate()} loading={saveMutation.isPending} disabled={saveMutation.isPending} style={styles.saveBtn} contentStyle={styles.saveBtnContent} labelStyle={styles.saveBtnLabel}>
          Save Profile
        </Button>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.black },
  content: { padding: theme.spacing.lg, paddingTop: 60, paddingBottom: 60 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: theme.spacing.xl },
  headerTitle: { ...theme.typography.h1, color: theme.colors.petal },
  logoutLabel: { ...theme.typography.label },
  surface: { padding: 20, borderRadius: theme.radius.md, backgroundColor: theme.colors.black2, marginBottom: theme.spacing.xl, borderWidth: 1, borderColor: theme.colors.iron },
  strengthBox: { flexDirection: "row", alignItems: "center" },
  strengthText: { marginLeft: theme.spacing.md },
  strengthTitle: { ...theme.typography.bodySmall, color: theme.colors.dust },
  strengthScore: { ...theme.typography.h2, color: theme.colors.petal },
  sectionLabel: { ...theme.typography.label, color: theme.colors.dust, marginBottom: theme.spacing.sm, marginTop: 4 },
  input: { backgroundColor: theme.colors.black2, marginBottom: 20 },
  textArea: { minHeight: 100 },
  saveBtn: { marginTop: 12, borderRadius: theme.radius.pill, backgroundColor: theme.colors.ash },
  saveBtnContent: { paddingVertical: 8 },
  saveBtnLabel: { ...theme.typography.button, color: theme.colors.black },
});
