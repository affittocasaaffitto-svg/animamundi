import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLanguage } from '@/context/LanguageContext';
import { Colors } from '@/constants/colors';

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  transparent?: boolean;
}

export default function Header({
  title,
  showBack = false,
  onBack,
  transparent = false,
}: HeaderProps) {
  const insets = useSafeAreaInsets();
  const { language, setLanguage } = useLanguage();

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + 8,
          backgroundColor: transparent ? 'transparent' : Colors.cardBg,
          borderBottomWidth: transparent ? 0 : 1,
        },
      ]}
    >
      <View style={styles.inner}>
        {/* Left: back button or logo */}
        <View style={styles.leftSection}>
          {showBack && onBack ? (
            <TouchableOpacity
              onPress={onBack}
              style={styles.backButton}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Text style={styles.backArrow}>‹</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.logoContainer}>
              <Text style={styles.logoText}>AnimaMundi</Text>
            </View>
          )}
        </View>

        {/* Center: optional title */}
        {title ? (
          <View style={styles.centerSection}>
            <Text style={styles.titleText} numberOfLines={1}>
              {title}
            </Text>
          </View>
        ) : (
          <View style={styles.centerSection} />
        )}

        {/* Right: language switcher */}
        <View style={styles.rightSection}>
          <View style={styles.languageSwitcher}>
            <TouchableOpacity
              onPress={() => setLanguage('it')}
              style={[
                styles.langButton,
                language === 'it' ? styles.langButtonActive : styles.langButtonInactive,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Switch to Italian"
            >
              <Text
                style={[
                  styles.langText,
                  language === 'it' ? styles.langTextActive : styles.langTextInactive,
                ]}
              >
                IT
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setLanguage('en')}
              style={[
                styles.langButton,
                language === 'en' ? styles.langButtonActive : styles.langButtonInactive,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Switch to English"
            >
              <Text
                style={[
                  styles.langText,
                  language === 'en' ? styles.langTextActive : styles.langTextInactive,
                ]}
              >
                EN
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderBottomColor: Colors.glassBorder,
    zIndex: 100,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    minHeight: 48,
  },
  leftSection: {
    flex: 1,
    alignItems: 'flex-start',
  },
  centerSection: {
    flex: 2,
    alignItems: 'center',
  },
  rightSection: {
    flex: 1,
    alignItems: 'flex-end',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoText: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 20,
    color: Colors.gold,
    letterSpacing: 0.5,
  },
  titleText: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 17,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  backButton: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 36,
    height: 36,
  },
  backArrow: {
    fontSize: 32,
    color: Colors.gold,
    lineHeight: 36,
    marginTop: -4,
  },
  languageSwitcher: {
    flexDirection: 'row',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  langButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  langButtonActive: {
    backgroundColor: Colors.gold,
  },
  langButtonInactive: {
    backgroundColor: 'transparent',
  },
  langText: {
    fontSize: 12,
    fontFamily: 'Montserrat_400Regular',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  langTextActive: {
    color: Colors.darkNavy,
  },
  langTextInactive: {
    color: Colors.textSecondary,
  },
});
