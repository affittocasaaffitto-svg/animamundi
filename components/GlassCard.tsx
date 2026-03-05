import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { Colors } from '@/constants/colors';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  intensity?: number;
  borderColor?: string;
  padding?: number;
}

export default function GlassCard({
  children,
  style,
  intensity = 20,
  borderColor = Colors.glassBorder,
  padding = 16,
}: GlassCardProps) {
  return (
    <View style={[styles.wrapper, { borderColor }, style]}>
      <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
      <View style={[styles.overlay, StyleSheet.absoluteFill]} />
      <View style={[styles.content, { padding }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
  },
  overlay: {
    backgroundColor: Colors.glassBg,
    borderRadius: 16,
  },
  content: {
    position: 'relative',
    zIndex: 1,
  },
});
