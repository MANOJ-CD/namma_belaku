import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { Sparkles, Scan, Cpu } from 'lucide-react-native';
import { Colors } from '../theme/colors';

interface AiScannerOverlayProps {
  scanning: boolean;
}

const TELEMETRY_MESSAGES = [
  'GEMINI NEURAL AUDIT: VERIFYING CIVIC INFRASTRUCTURE...',
  'SCREENING FOR BIOLOGICAL ENTITIES & SELFIES...',
  'FILTERING NON-CIVIC & HOUSEHOLD OBJECTS...',
  'VALIDATING STREETLIGHT, WIRE & TRANSFORMER CONFORMANCE...',
  'DETECTING STRUCTURAL POLE & ARC ANOMALIES...',
  'CROSS-REFERENCING BBMP & BESCOM UTILITY SERVICES...',
];

export const AiScannerOverlay: React.FC<AiScannerOverlayProps> = ({ scanning }) => {
  const scanAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0.6)).current;
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    if (!scanning) return;

    // Laser beam vertical sweep loop
    const sweep = Animated.loop(
      Animated.sequence([
        Animated.timing(scanAnim, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(scanAnim, {
          toValue: 0,
          duration: 1600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );

    // Glowing border pulse
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.4,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );

    sweep.start();
    pulse.start();

    // Rotate telemetry text
    const interval = setInterval(() => {
      setMsgIdx((prev) => (prev + 1) % TELEMETRY_MESSAGES.length);
    }, 1200);

    return () => {
      sweep.stop();
      pulse.stop();
      clearInterval(interval);
    };
  }, [scanning, scanAnim, pulseAnim]);

  if (!scanning) return null;

  const beamTranslateY = scanAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 180],
  });

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Corner HUD targeting brackets */}
      <View style={[styles.corner, styles.cornerTL]} />
      <View style={[styles.corner, styles.cornerTR]} />
      <View style={[styles.corner, styles.cornerBL]} />
      <View style={[styles.corner, styles.cornerBR]} />

      {/* Holographic Glowing Laser Beam */}
      <Animated.View
        style={[
          styles.laserBeam,
          {
            transform: [{ translateY: beamTranslateY }],
          },
        ]}
      >
        <View style={styles.laserLine} />
        <View style={styles.laserGlow} />
      </Animated.View>

      {/* Live AI Telemetry HUD Badge */}
      <Animated.View style={[styles.hudBadge, { opacity: pulseAnim }]}>
        <View style={styles.hudHeader}>
          <Cpu size={14} color={Colors.neonCyan} />
          <Text style={styles.hudTitle}>GEMINI 2.5 VISION NEURAL AUDIT</Text>
        </View>
        <Text style={styles.hudTelemetryText}>
          {TELEMETRY_MESSAGES[msgIdx]}
        </Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(6, 182, 212, 0.12)',
    overflow: 'hidden',
    justifyContent: 'space-between',
    padding: 12,
  },
  corner: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: Colors.neonCyan,
  },
  cornerTL: {
    top: 8,
    left: 8,
    borderTopWidth: 2.5,
    borderLeftWidth: 2.5,
    borderTopLeftRadius: 4,
  },
  cornerTR: {
    top: 8,
    right: 8,
    borderTopWidth: 2.5,
    borderRightWidth: 2.5,
    borderTopRightRadius: 4,
  },
  cornerBL: {
    bottom: 8,
    left: 8,
    borderBottomWidth: 2.5,
    borderLeftWidth: 2.5,
    borderBottomLeftRadius: 4,
  },
  cornerBR: {
    bottom: 8,
    right: 8,
    borderBottomWidth: 2.5,
    borderRightWidth: 2.5,
    borderBottomRightRadius: 4,
  },
  laserBeam: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 28,
  },
  laserLine: {
    height: 2.5,
    backgroundColor: Colors.neonCyan,
    shadowColor: Colors.neonCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 6,
  },
  laserGlow: {
    height: 24,
    backgroundColor: 'rgba(0, 229, 255, 0.22)',
  },
  hudBadge: {
    alignSelf: 'center',
    backgroundColor: 'rgba(10, 15, 29, 0.92)',
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 229, 255, 0.45)',
    marginTop: 'auto',
    marginBottom: 8,
    alignItems: 'center',
  },
  hudHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  hudTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.neonCyan,
    letterSpacing: 1,
  },
  hudTelemetryText: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.slate200,
    letterSpacing: 0.5,
  },
});
