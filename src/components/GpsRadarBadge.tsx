import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, Easing, Platform } from 'react-native';
import { MapPin, Navigation, Crosshair, Check } from 'lucide-react-native';
import { Colors } from '../theme/colors';

interface GpsRadarBadgeProps {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  address: string;
  isLocating: boolean;
  onRefreshGps: () => void;
}

export const GpsRadarBadge: React.FC<GpsRadarBadgeProps> = ({
  latitude,
  longitude,
  accuracy,
  address,
  isLocating,
  onRefreshGps,
}) => {
  const radarSpin = useRef(new Animated.Value(0)).current;
  const rippleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Continuous slow radar pulse
    const ripple = Animated.loop(
      Animated.timing(rippleAnim, {
        toValue: 1,
        duration: 2200,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      })
    );

    ripple.start();
    return () => ripple.stop();
  }, [rippleAnim]);

  useEffect(() => {
    if (isLocating) {
      const spin = Animated.loop(
        Animated.timing(radarSpin, {
          toValue: 1,
          duration: 1200,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
      spin.start();
      return () => spin.stop();
    }
  }, [isLocating, radarSpin]);

  const spinInterpolate = radarSpin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const rippleScale = rippleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 2.2],
  });

  const rippleOpacity = rippleAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.7, 0.35, 0],
  });

  return (
    <View style={styles.card}>
      {/* Background ambient radar glow */}
      <View style={styles.radarVisualWrap}>
        <Animated.View
          style={[
            styles.radarRipple,
            {
              transform: [{ scale: rippleScale }],
              opacity: rippleOpacity,
            },
          ]}
        />
        <Animated.View
          style={[
            styles.radarCenter,
            isLocating && { transform: [{ rotate: spinInterpolate }] },
          ]}
        >
          <Crosshair size={20} color={isLocating ? Colors.neonCyan : Colors.neonAmber} />
        </Animated.View>
      </View>

      <View style={styles.contentWrap}>
        <View style={styles.topRow}>
          <View style={styles.satelliteStatus}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: isLocating ? Colors.neonCyan : Colors.neonEmerald },
              ]}
            />
            <Text style={styles.satelliteText}>
              {isLocating ? 'SEARCHING GPS SATELLITES...' : 'LIVE BENGALURU GPS LOCKED'}
            </Text>
          </View>

          {accuracy !== null && (
            <View style={styles.accuracyPill}>
              <Text style={styles.accuracyText}>±{accuracy}m Accuracy</Text>
            </View>
          )}
        </View>

        <Text style={styles.addressText} numberOfLines={2}>
          {address || 'Fetching live street location...'}
        </Text>

        <View style={styles.bottomMetaRow}>
          <Text style={styles.coordsText}>
            {latitude.toFixed(5)}° N, {longitude.toFixed(5)}° E
          </Text>

          <TouchableOpacity
            style={[styles.refreshBtn, isLocating && styles.refreshBtnActive]}
            onPress={onRefreshGps}
            activeOpacity={0.7}
            disabled={isLocating}
          >
            <Navigation size={12} color="#FFF" style={styles.btnIcon} />
            <Text style={styles.refreshBtnText}>
              {isLocating ? 'Locating...' : 'Update Pin'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#111827',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    shadowColor: Colors.neonAmber,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  radarVisualWrap: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radarRipple: {
    position: 'absolute',
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(245, 158, 11, 0.25)',
  },
  radarCenter: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentWrap: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  satelliteStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  satelliteText: {
    fontSize: 9,
    fontWeight: '800',
    color: Colors.slate300,
    letterSpacing: 0.8,
  },
  accuracyPill: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  accuracyText: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.neonEmerald,
  },
  addressText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.white,
    lineHeight: 18,
    marginBottom: 6,
  },
  bottomMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  coordsText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.slate400,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.5)',
  },
  refreshBtnActive: {
    backgroundColor: 'rgba(6, 182, 212, 0.3)',
    borderColor: Colors.neonCyan,
  },
  btnIcon: {
    marginRight: 4,
  },
  refreshBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.white,
  },
});
