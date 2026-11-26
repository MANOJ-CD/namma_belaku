import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing, Dimensions } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop, Circle } from 'react-native-svg';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface SilkLightWavesProps {
  height?: number;
  variant?: 'amber' | 'cyan' | 'mixed';
  opacity?: number;
}

export const SilkLightWaves: React.FC<SilkLightWavesProps> = ({
  height = 180,
  variant = 'mixed',
  opacity = 0.85,
}) => {
  const waveAnim1 = useRef(new Animated.Value(0)).current;
  const waveAnim2 = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    // Gentle floating translation for wave 1
    const loop1 = Animated.loop(
      Animated.sequence([
        Animated.timing(waveAnim1, {
          toValue: 1,
          duration: 7000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(waveAnim1, {
          toValue: 0,
          duration: 7000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    // Counter-sway for wave 2
    const loop2 = Animated.loop(
      Animated.sequence([
        Animated.timing(waveAnim2, {
          toValue: 1,
          duration: 9000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(waveAnim2, {
          toValue: 0,
          duration: 9000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    // Subtle luminosity breathing
    const loopPulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 3500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.65,
          duration: 3500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    loop1.start();
    loop2.start();
    loopPulse.start();

    return () => {
      loop1.stop();
      loop2.stop();
      loopPulse.stop();
    };
  }, [waveAnim1, waveAnim2, pulseAnim]);

  const translateY1 = waveAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -12],
  });

  const scaleX1 = waveAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.05],
  });

  const translateY2 = waveAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: [-8, 6],
  });

  return (
    <View style={[styles.container, { height, opacity }]} pointerEvents="none">
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            transform: [{ translateY: translateY1 }, { scaleX: scaleX1 }],
            opacity: pulseAnim,
          },
        ]}
      >
        <Svg width={SCREEN_WIDTH} height={height} viewBox={`0 0 375 ${height}`}>
          <Defs>
            <LinearGradient id="amberSilk" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#FFB800" stopOpacity="0.5" />
              <Stop offset="50%" stopColor="#F59E0B" stopOpacity="0.25" />
              <Stop offset="100%" stopColor="#78350F" stopOpacity="0.0" />
            </LinearGradient>
            <LinearGradient id="cyanSilk" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#00E5FF" stopOpacity="0.45" />
              <Stop offset="50%" stopColor="#3B82F6" stopOpacity="0.2" />
              <Stop offset="100%" stopColor="#1E3A8A" stopOpacity="0.0" />
            </LinearGradient>
          </Defs>

          {/* Flowing Silk Thread 1 */}
          <Path
            d={`M-40,${height * 0.4} C80,${height * 0.1} 180,${height * 0.75} 280,${height * 0.3} C340,${height * 0.1} 400,${height * 0.6} 450,${height * 0.35} L450,0 L-40,0 Z`}
            fill="url(#amberSilk)"
          />
        </Svg>
      </Animated.View>

      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            transform: [{ translateY: translateY2 }],
          },
        ]}
      >
        <Svg width={SCREEN_WIDTH} height={height} viewBox={`0 0 375 ${height}`}>
          {/* Flowing Silk Thread 2 */}
          <Path
            d={`M-20,${height * 0.25} C60,${height * 0.65} 170,${height * 0.2} 260,${height * 0.7} C320,${height * 0.9} 380,${height * 0.25} 440,${height * 0.5} L440,0 L-20,0 Z`}
            fill="url(#cyanSilk)"
          />
          {/* Luminous floating spark points */}
          <Circle cx="80" cy={height * 0.35} r="2.5" fill="#FFB800" opacity="0.6" />
          <Circle cx="210" cy={height * 0.55} r="3" fill="#00E5FF" opacity="0.7" />
          <Circle cx="320" cy={height * 0.3} r="2" fill="#FBBF24" opacity="0.5" />
        </Svg>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
});
