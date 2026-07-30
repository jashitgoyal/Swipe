import React, { useCallback } from "react";
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from "react-native";
import { FontAwesome5 } from "@expo/vector-icons";
import { useSwipeEngine } from "../hooks/useSwipeEngine";
import { SwipeDeck } from "../components/SwipeDeck";
import { theme } from "../constants/theme";

export function SwipeScreen() {
  const { jobs, jobIndex, busy, toastMsg, loadFeed, handleSwipe } = useSwipeEngine();

  const handleSwipeComplete = useCallback((jobId, direction) => {
    handleSwipe(direction);
  }, [handleSwipe]);

  const remainingJobs = jobs.slice(jobIndex);

  if (busy && jobs.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.cherry} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <FontAwesome5 name="seedling" size={28} color={theme.colors.ash} />
        <Text style={styles.headerTitle}>Discover</Text>
        <TouchableOpacity onPress={loadFeed} style={{ padding: 12, minWidth: 44, minHeight: 44, justifyContent: "center", alignItems: "center" }}>
          <FontAwesome5 name="sync-alt" size={20} color={theme.colors.dust} />
        </TouchableOpacity>
      </View>

      {toastMsg && (
        <View style={styles.toastBox}>
          <Text style={styles.toastText}>{toastMsg}</Text>
        </View>
      )}

      {remainingJobs.length > 0 ? (
        <View style={styles.deckContainer}>
          <SwipeDeck jobs={remainingJobs} onSwipeComplete={handleSwipeComplete} />
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <FontAwesome5 name="search" size={64} color={theme.colors.iron} style={{ marginBottom: 16 }} />
          <Text style={styles.emptyText}>No more jobs right now.</Text>
          <Text style={styles.emptySub}>Check back later or expand your profile skills.</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.black },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: theme.colors.black },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: theme.spacing.lg, paddingTop: 60, paddingBottom: 16, backgroundColor: theme.colors.black, zIndex: 10 },
  headerTitle: { ...theme.typography.h1, color: theme.colors.petal },
  deckContainer: { flex: 1, marginHorizontal: theme.spacing.lg, marginBottom: theme.spacing.xl, marginTop: theme.spacing.md },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center", padding: 40 },
  emptyText: { ...theme.typography.h2, color: theme.colors.dust, marginBottom: 8, textAlign: "center" },
  emptySub: { ...theme.typography.body, color: theme.colors.iron, textAlign: "center" },
  toastBox: { position: "absolute", top: 110, alignSelf: "center", backgroundColor: theme.colors.cherry, paddingHorizontal: 20, paddingVertical: 10, borderRadius: theme.radius.lg, zIndex: 100, shadowColor: theme.colors.black, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  toastText: { ...theme.typography.button, color: theme.colors.black },
});
