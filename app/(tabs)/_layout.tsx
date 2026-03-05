import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { useLanguage } from '@/context/LanguageContext';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { isIT } = useLanguage();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.navy,
          borderTopWidth: 1,
          borderTopColor: Colors.gold,
          height: 70 + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: 8,
        },
        tabBarActiveTintColor: Colors.gold,
        tabBarInactiveTintColor: 'rgba(212,175,55,0.4)',
        tabBarLabelStyle: {
          fontFamily: 'Montserrat_600SemiBold',
          fontSize: 11,
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: isIT ? 'Scopri' : 'Discover',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name={'compass' as IoniconsName} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: isIT ? 'Esplora' : 'Explore',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name={'globe-outline' as IoniconsName} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="daily"
        options={{
          title: isIT ? 'Giorno' : 'Daily',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name={'sunny-outline' as IoniconsName} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: isIT ? 'Santuario' : 'Sanctuary',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name={'person-outline' as IoniconsName} size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
