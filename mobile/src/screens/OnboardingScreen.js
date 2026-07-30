import React from "react";
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from "react-native";
import { TextInput, Button } from "react-native-paper";
import { FontAwesome5 } from "@expo/vector-icons";

import { useProfile } from "../hooks/useProfile";
import { theme } from "../constants/theme";

export function OnboardingScreen() {
  const {
    step,
    setStep,
    busy,
    rawText,
    setRawText,
    file,
    role,
    setRole,
    experience,
    setExperience,
    location,
    setLocation,
    skillsText,
    setSkillsText,
    handleSelectPdf,
    handleMagicParse,
    handleSaveProfile,
    logout,
  } = useProfile();

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <FontAwesome5 name="seedling" size={48} color={theme.colors.ash} />
          <Text style={styles.title}>Welcome to Jobify</Text>
          <Text style={styles.subtitle}>Let's craft your intelligent profile.</Text>
        </View>

        {step === 1 ? (
          <View style={styles.stepBox}>
            <View style={styles.aiBadge}>
               <FontAwesome5 name="magic" size={16} color={theme.colors.petal} style={{marginRight: 8}} />
               <Text style={styles.aiText}>Magic AI Resume Setup</Text>
            </View>
            <Text style={styles.instructions}>Upload your PDF resume or paste your LinkedIn bio. Our AI will automatically piece it together.</Text>
            
            <TouchableOpacity onPress={handleSelectPdf} style={styles.uploadBox}>
              <FontAwesome5 name="file-pdf" size={24} color={file ? theme.colors.cherry : theme.colors.dust} />
              <Text style={[styles.uploadText, file && {color: theme.colors.cherry}]}>
                {file ? file.name : "Tap to Select PDF Resume"}
              </Text>
            </TouchableOpacity>

            <Text style={styles.orText}>- OR -</Text>

            <TextInput
              mode="outlined"
              multiline
              value={rawText}
              onChangeText={setRawText}
              placeholder="e.g. I am a frontend developer with 4 years of React..."
              style={styles.textArea}
              outlineColor={theme.colors.iron}
              activeOutlineColor={theme.colors.cherry}
              textColor={theme.colors.petal}
              placeholderTextColor={theme.colors.iron}
            />
            <Button mode="contained" onPress={handleMagicParse} loading={busy} disabled={busy} style={styles.btn} labelStyle={styles.btnLabel}>
              Generate Profile
            </Button>
            
            <TouchableOpacity onPress={() => setStep(2)} style={styles.skipBtn}>
              <Text style={styles.skipText}>Skip & fill manually</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={logout} style={{ marginTop: 24, alignItems: "center" }}>
              <Text style={{ ...theme.typography.label, color: theme.colors.cherry }}>⟵ Log Out & Go Back</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.stepBox}>
            <Text style={styles.instructions}>Review or edit your parsed details before diving into matches!</Text>
            
            <TextInput mode="outlined" label="Job Title" value={role} onChangeText={setRole} style={styles.input} outlineColor={theme.colors.iron} activeOutlineColor={theme.colors.cherry} textColor={theme.colors.petal} />
            <TextInput mode="outlined" label="Years of Exp" value={experience} onChangeText={setExperience} keyboardType="numeric" style={styles.input} outlineColor={theme.colors.iron} activeOutlineColor={theme.colors.cherry} textColor={theme.colors.petal} />
            <TextInput mode="outlined" label="Location" value={location} onChangeText={setLocation} style={styles.input} outlineColor={theme.colors.iron} activeOutlineColor={theme.colors.cherry} textColor={theme.colors.petal} />
            <TextInput mode="outlined" label="Top Skills" multiline value={skillsText} onChangeText={setSkillsText} style={[styles.input, {minHeight:80}]} outlineColor={theme.colors.iron} activeOutlineColor={theme.colors.cherry} textColor={theme.colors.petal} />

            <Button mode="contained" onPress={handleSaveProfile} loading={busy} disabled={busy} style={styles.btnFinish} labelStyle={styles.btnLabelFinish}>
              Launch Discovery Feed
            </Button>

            <TouchableOpacity onPress={() => setStep(1)} style={styles.skipBtn}>
              <Text style={styles.skipText}>⟵ Back to Setup</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.black },
  content: { padding: theme.spacing.xl, paddingTop: 80, paddingBottom: 60 },
  header: { alignItems: "center", marginBottom: 40 },
  title: { ...theme.typography.h1, color: theme.colors.petal, marginTop: theme.spacing.md, marginBottom: theme.spacing.sm, textAlign: "center" },
  subtitle: { ...theme.typography.body, color: theme.colors.dust, textAlign: "center" },
  stepBox: { backgroundColor: theme.colors.black2, padding: theme.spacing.lg, borderRadius: theme.radius.xl, borderWidth: 1, borderColor: theme.colors.iron },
  aiBadge: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(237,175,184,0.15)", alignSelf: "flex-start", paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.sm, borderRadius: theme.radius.lg, marginBottom: theme.spacing.md, borderWidth: 1, borderColor: theme.colors.cherry },
  aiText: { ...theme.typography.label, color: theme.colors.cherry },
  instructions: { ...theme.typography.body, color: theme.colors.dust, marginBottom: theme.spacing.md, lineHeight: 22 },
  uploadBox: { backgroundColor: theme.colors.black3, padding: 20, borderRadius: theme.radius.md, borderWidth: 1, borderColor: theme.colors.iron, borderStyle: "dashed", alignItems: "center", marginBottom: theme.spacing.md },
  uploadText: { ...theme.typography.label, color: theme.colors.dust, marginTop: theme.spacing.sm },
  orText: { ...theme.typography.label, color: theme.colors.iron, textAlign: "center", marginBottom: theme.spacing.md },
  textArea: { backgroundColor: theme.colors.black3, minHeight: 180, marginBottom: theme.spacing.lg },
  input: { backgroundColor: theme.colors.black3, marginBottom: theme.spacing.md },
  btn: { borderRadius: theme.radius.xl, backgroundColor: theme.colors.ash, paddingVertical: 6 },
  btnLabel: { ...theme.typography.button, color: theme.colors.black },
  btnFinish: { borderRadius: theme.radius.xl, backgroundColor: theme.colors.cherry, paddingVertical: 6, marginTop: theme.spacing.sm },
  btnLabelFinish: { ...theme.typography.button, color: theme.colors.black },
  skipBtn: { marginTop: theme.spacing.lg, alignItems: "center" },
  skipText: { ...theme.typography.label, color: theme.colors.iron },
});
