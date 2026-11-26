import React, { useRef, useEffect } from 'react';
import { TouchableOpacity, StyleSheet, Animated, Text, View } from 'react-native';
import { Sun, Moon } from 'lucide-react-native';
import { useTheme } from '../theme/ThemeContext';
import { Colors } from '../theme/colors';

export const ThemeToggleBtn: React.FC = () => {
  const { isDark, toggleTheme, colors } = useTheme();
  const rotateAnim = useRef(new Animated.Value(isDark ? 0 : 1)).current;

  useEffect(() => {
    Animated.spring(rotateAnim, {
      toValue: isDark ? 0 : 1,
      useNativeDriver: true,
      friction: 6,
      tension: 40,
    }).start();
  }, [isDark, rotateAnim]);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  return (
    <TouchableOpacity
      style={[
        styles.btn,
        {
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#F1F5F9',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : '#CBD5E1',
        },
      ]}
      onPress={toggleTheme}
      activeOpacity={0.75}
      accessibilityLabel={`Switch to ${isDark ? 'Light' : 'Dark'} Theme`}
    >
      <Animated.View style={{ transform: [{ rotate }] }}>
        {isDark ? (
          <Sun size={17} color={Colors.neonAmber} />
        ) : (
          <Moon size={17} color={Colors.blue600} />
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  btn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

