import React from 'react'
import { Tabs } from 'expo-router'
import { useColorScheme } from '@/hooks/use-color-scheme';
import { HapticTab } from '@/components/haptic-tab';
import { Colors } from '@/constants/theme';
import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <Tabs 
    screenOptions={{
      tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
      headerShown: false,
     tabBarButton: HapticTab,
     tabBarBackground: () => null,
     tabBarStyle: Platform.select({
      ios: {
        backgroundColor: 'transparent',
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 80,
        overflow: 'hidden',
      },
      android: {
        backgroundColor: Colors[colorScheme ?? 'light'].background,
      },
    }),
    }}
    >
      <Tabs.Screen name="index" 
      options={{ title: "Home" ,
        tabBarIcon: ({ color }) => (
          <Ionicons name="home-outline" size={24} color={color} />
        ),

      }} />
      <Tabs.Screen name="wishlist" 
      options={{ title: "Wishlist" ,
        tabBarIcon: ({ color }) => (
          <Ionicons name="heart-outline" size={24} color={color} />
        ),
      }} />
      <Tabs.Screen name="messages" 
      options={{ title: "Messages" ,
        tabBarIcon: ({ color }) => (
          <Ionicons name="chatbubble-outline" size={24} color={color} />
        ),
      }} />
      <Tabs.Screen name="profile" 
      options={{ title: "Profile" ,
        tabBarIcon: ({ color }) => (
          <Ionicons name="person-outline" size={24} color={color} />
        ),
      }} />
      <Tabs.Screen name="cart" 
      options={{ title: "cart" ,
        tabBarIcon: ({ color }) => (
          <Ionicons name="cart-outline" size={24} color={color} />
        ),
      }} />
      </Tabs>
  )
}

