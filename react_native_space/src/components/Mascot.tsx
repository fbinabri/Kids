import React, { useEffect } from 'react';
import { Text, StyleSheet, View, Image, Platform } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withRepeat, withSequence,
  withTiming, withSpring, Easing,
} from 'react-native-reanimated';

type MascotState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'sleeping';

interface Props {
  state?: MascotState;
  size?: number;
  speechBubble?: string;
}

const melodyImage = require('../../assets/my-melody.png');

export const Mascot: React.FC<Props> = ({ state = 'idle', size = 120, speechBubble }) => {
  const translateY = useSharedValue(0);
  const scaleVal = useSharedValue(1);
  const rotate = useSharedValue(0);

  useEffect(() => {
    if (state === 'idle' || state === 'speaking') {
      translateY.value = withRepeat(
        withSequence(
          withTiming(-8, { duration: 800, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        ),
        -1, true,
      );
      scaleVal.value = withSpring(1);
      rotate.value = withTiming(0);
    } else if (state === 'listening') {
      translateY.value = withTiming(0);
      scaleVal.value = withRepeat(
        withSequence(withTiming(1.1, { duration: 500 }), withTiming(1, { duration: 500 })),
        -1, true,
      );
    } else if (state === 'thinking') {
      translateY.value = withTiming(0);
      rotate.value = withRepeat(
        withSequence(withTiming(10, { duration: 400 }), withTiming(-10, { duration: 400 })),
        -1, true,
      );
      scaleVal.value = withSpring(1);
    } else if (state === 'sleeping') {
      translateY.value = withTiming(0);
      scaleVal.value = withSpring(0.9);
      rotate.value = withTiming(15);
    }
  }, [state, translateY, scaleVal, rotate]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { scale: scaleVal.value },
      { rotate: `${rotate.value}deg` },
    ],
  }));

  // State indicator emoji overlay
  const stateIndicator = state === 'sleeping' ? '💤' : state === 'thinking' ? '💭' : state === 'listening' ? '🎵' : state === 'speaking' ? '🎶' : null;

  return (
    <View style={styles.wrapper}>
      {speechBubble ? (
        <View style={styles.bubble}>
          <Text style={styles.bubbleText}>{speechBubble}</Text>
          <View style={styles.bubbleArrow} />
        </View>
      ) : null}
      <Animated.View style={[animStyle, { width: size, height: size, justifyContent: 'center', alignItems: 'center' }]}>
        <Image
          source={melodyImage}
          style={{ width: size * 0.85, height: size * 0.85 }}
          resizeMode="contain"
          accessibilityLabel="My Melody mascot"
        />
        {stateIndicator ? (
          <View style={styles.indicator}>
            <Text style={{ fontSize: size * 0.18 }}>{stateIndicator}</Text>
          </View>
        ) : null}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center' },
  bubble: {
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 8,
    maxWidth: 260,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  bubbleText: { fontSize: 15, color: '#2D3436', textAlign: 'center' },
  bubbleArrow: {
    position: 'absolute',
    bottom: -8,
    alignSelf: 'center',
    left: '45%',
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#fff',
  },
  indicator: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
});
