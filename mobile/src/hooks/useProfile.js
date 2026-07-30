import { useState } from "react";
import { Alert } from "react-native";
import { useMutation } from "@tanstack/react-query";
import { useAuthStore } from "../stores/authStore";
import { useOnboardingStore } from "../stores/onboardingStore";
import { profileService } from "../services/profileService";
import * as DocumentPicker from "expo-document-picker";

export function useProfile() {
  const token = useAuthStore(state => state.token);
  const apiBaseUrl = useAuthStore(state => state.apiBaseUrl);
  const completeOnboarding = useAuthStore(state => state.completeOnboarding);
  const logout = useAuthStore(state => state.logout);

  const step = useOnboardingStore(state => state.currentStep);
  const setStep = useOnboardingStore(state => state.setStep);
  const data = useOnboardingStore(state => state.data);
  const updateData = useOnboardingStore(state => state.updateData);

  const [rawText, setRawText] = useState("");
  const [file, setFile] = useState(null);

  const role = data.role || "";
  const setRole = (r) => updateData({ role: r });
  
  const experience = data.experience || "";
  const setExperience = (e) => updateData({ experience: e });
  
  const location = data.location || "";
  const setLocation = (l) => updateData({ location: l });
  
  const skillsText = data.skillsText || "";
  const setSkillsText = (s) => updateData({ skillsText: s });

  const handleSelectPdf = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({ type: "application/pdf" });
      if (!res.canceled && res.assets && res.assets.length > 0) {
        setFile(res.assets[0]);
      }
    } catch (e) {
      Alert.alert("File Error", "Could not pick document");
    }
  };

  const parseMutation = useMutation({
    mutationFn: async (formData) => profileService.parseResumeForm(apiBaseUrl, token, formData),
    onSuccess: (resData) => {
      updateData({
        role: resData.role || "",
        experience: resData.experience_level ? String(resData.experience_level) : "",
        location: resData.location || "",
        skillsText: resData.skills?.join(", ") || "",
      });
      setStep(2);
    },
    onError: (e) => Alert.alert("Parsing Failed", String(e))
  });

  const handleMagicParse = () => {
    if (!rawText.trim() && !file) {
      return Alert.alert("Hold up", "Please upload a PDF or paste your resume text first.");
    }
    const formData = new FormData();
    if (rawText) formData.append("text", rawText);
    if (file) {
      formData.append("resumePdf", {
        uri: file.uri,
        name: file.name,
        type: file.mimeType || "application/pdf",
      });
    }
    parseMutation.mutate(formData);
  };

  const saveMutation = useMutation({
    mutationFn: () => profileService.updateProfile(apiBaseUrl, token, {
      role,
      experience_level: experience,
      location,
      skills: skillsText.split(",").map(s => s.trim()).filter(Boolean),
      bio: "",
    }),
    onSuccess: () => completeOnboarding(),
    onError: (e) => Alert.alert("Save Failed", String(e))
  });

  const handleSaveProfile = () => saveMutation.mutate();

  const busy = parseMutation.isPending || saveMutation.isPending;

  return {
    step, setStep, busy,
    rawText, setRawText, file,
    role, setRole,
    experience, setExperience,
    location, setLocation,
    skillsText, setSkillsText,
    handleSelectPdf, handleMagicParse, handleSaveProfile, logout,
  };
}
