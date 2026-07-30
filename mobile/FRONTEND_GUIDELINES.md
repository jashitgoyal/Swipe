# JobSwipe — React Native Specific Coding Practices

## 1. COMPONENT ARCHITECTURE
- Strict file ordering (Imports, Types, Constants, Component, Sub-components, Styles)
- Max 200 lines per component file.
- Destructure tight props objects, define defaults in signatures.
- Named exports exclusively (no `export default`).

## 2. PERFORMANCE
- Use `React.memo` for list items.
- Avoid anonymous functions in props; use `useCallback` and `useMemo` strictly.
- **MANDATORY**: Use `@shopify/flash-list` instead of `FlatList`.
- **MANDATORY**: Use `react-native-fast-image` for all remote assets.
- Preload upcoming images explicitly.
- Defer heavy computation past animation frames via `requestAnimationFrame`.

## 3. GESTURES & ANIMATIONS
- **MANDATORY**: All swipe animations MUST use `react-native-reanimated` v2+ worklets and `react-native-gesture-handler` (`PanGestureHandler`).
- No React Native core `Animated` or `PanResponder`.
- Utilize `withSpring` and `withTiming` strictly. Call JS from UI threads only via `runOnJS`.

## 4. NAVIGATION
- Define strictly typed RootStackParamList.
- Pass explicitly primitive IDs via params (e.g. `jobId`), never full objects.
- Setup explicit deep linking config for every screen out of the box.

## 5. DATA FETCHING & STATE
- **MANDATORY**: Use TanStack React Query (`useQuery`, `useMutation`) for all server-side state natively.
- Handle optimistic UI updates via `queryClient.setQueryData`.
- Use `Zustand` for isolated global UI stores. DO NOT use gigantic single stores.
- Every async component must rigorously tackle `isLoading`, `isError`, and `Skeleton` screen states.

## 6. FORMS & INPUTS
- Wrap input forms securely inside `KeyboardAvoidingView` natively.
- Rely on `keyboardShouldPersistTaps="handled"`. Validate selectively on blur.

## 7. STYLING
- Use strictly mapped `StyleSheet.create`. No inline object passing.
- Extrapolate all strict values to a centralized `constants/theme.ts` file.

## 8. MEMORY & LEAKS
- Return active `useEffect` cleanup bindings securely for timers and socket tunnels.
- Use `react-hooks/exhaustive-deps`. Do not suppress it.

## 9. TESTING & ACCESSIBILITY
- Embed `testID` uniformly across all actionable elements.
- Expand hit areas for small touch targets (min 44x44).
- Respect native `accessibilityLabel` arrays carefully.

## 10. ERROR BOUNDARIES
- Deploy active `ErrorBoundary` classes around vital views to prevent hard unmount crashes.
