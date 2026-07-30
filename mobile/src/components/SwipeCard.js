import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { FontAwesome5 } from '@expo/vector-icons';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { theme } from '../constants/theme';

const SWIPE_THRESHOLD = 120;
const CARD_ROTATION_FACTOR = 15;
const SPRING_SNAP_BACK = { damping: 15, stiffness: 100, mass: 0.8 };

import { LinearGradient } from 'expo-linear-gradient';

export const SwipeCard = React.memo(function SwipeCard({ job, onSwipe, stackIndex }) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  const gesture = Gesture.Pan()
    .onStart(() => {
      startX.value = translateX.value;
      startY.value = translateY.value;
    })
    .onUpdate((event) => {
      translateX.value = startX.value + event.translationX;
      translateY.value = startY.value + event.translationY;
    })
    .onEnd((event) => {
      const shouldSwipeRight = event.translationX > SWIPE_THRESHOLD;
      const shouldSwipeLeft  = event.translationX < -SWIPE_THRESHOLD;

      if (shouldSwipeRight) {
        translateX.value = withTiming(500, { duration: 300 }, () => {
          runOnJS(onSwipe)("right");
        });
      } else if (shouldSwipeLeft) {
        translateX.value = withTiming(-500, { duration: 300 }, () => {
          runOnJS(onSwipe)("left");
        });
      } else {
        translateX.value = withSpring(0, SPRING_SNAP_BACK);
        translateY.value = withSpring(0, SPRING_SNAP_BACK);
      }
    });

  const cardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-200, 0, 200],
      [-CARD_ROTATION_FACTOR, 0, CARD_ROTATION_FACTOR],
      Extrapolation.CLAMP
    );

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
        { scale: stackIndex === 0 ? 1 : Math.max(0.8, 1 - (stackIndex * 0.05)) },
      ],
      top: stackIndex * 15,
    };
  });

  const likeOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [20, 100], [0, 1], Extrapolation.CLAMP),
  }));

  const nopeOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-20, -100], [0, 1], Extrapolation.CLAMP),
  }));

  if (!job) {
    return <View style={[styles.card, { backgroundColor: "transparent", borderWidth: 0, elevation: 0 }]} />;
  }

  return (
    <GestureDetector gesture={stackIndex === 0 ? gesture : Gesture.Pan()}>
      <Animated.View style={[styles.card, cardStyle, { zIndex: 100 - stackIndex }]}>
        
        {/* Dynamic Image Background */}
        {job.company_logo_url ? (
          <Image 
            source={{ uri: job.company_logo_url }} 
            style={[StyleSheet.absoluteFillObject, { opacity: 0.8 }]} 
            contentFit="cover" 
            blurRadius={20}
          />
        ) : (
          <View style={[StyleSheet.absoluteFillObject, { backgroundColor: theme.colors.iron }]} />
        )}

        {/* Gradient Overlay for Text Legibility */}
        <LinearGradient
          colors={['transparent', 'rgba(17, 17, 17, 0.7)', 'rgba(17, 17, 17, 1)']}
          style={StyleSheet.absoluteFillObject}
          locations={[0.2, 0.6, 1]}
        />

        <View style={styles.cardContent}>
          <Animated.View style={[styles.likeStamp, likeOpacity]}>
            <Text style={styles.stampText}>APPLY</Text>
          </Animated.View>

          <Animated.View style={[styles.nopeStamp, nopeOpacity]}>
            <Text style={[styles.stampText, { color: theme.colors.iron, borderColor: theme.colors.iron }]}>
              PASS
            </Text>
          </Animated.View>

          <View style={styles.topRow}>
            {job.company_logo_url ? (
              <Image source={{ uri: job.company_logo_url }} style={styles.logo} contentFit="cover" />
            ) : (
              <View style={[styles.logo, { justifyContent: "center", alignItems: "center" }]}>
                <FontAwesome5 name="building" color={theme.colors.petal} size={20} />
              </View>
            )}
          </View>

          <Text style={styles.cardTitle}>{job.title}</Text>
          <Text style={styles.cardCompany}>{job.company_name} • {job.location}</Text>
        </View>
      </Animated.View>
    </GestureDetector>
  );
});

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.black2,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    overflow: 'hidden',
  },
  cardContent: {
    padding: theme.spacing.lg,
    flex: 1,
    justifyContent: "flex-end",
  },
  likeStamp: {
    position: 'absolute',
    top: 50,
    left: 40,
    transform: [{ rotate: '-20deg' }],
    zIndex: 10,
  },
  nopeStamp: {
    position: 'absolute',
    top: 50,
    right: 40,
    transform: [{ rotate: '20deg' }],
    zIndex: 10,
  },
  stampText: {
    borderWidth: 4,
    borderColor: theme.colors.sapphire,
    color: theme.colors.sapphire,
    fontSize: 40,
    fontWeight: 'bold',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 10,
  },
  topRow: {
    marginBottom: 20,
  },
  logo: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.black3,
  },
  cardTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.white,
    marginBottom: 8,
  },
  cardCompany: {
    fontSize: 18,
    color: theme.colors.iron,
  },
});