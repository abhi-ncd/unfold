import { Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

import HomeActive from '../../assets/icons/home-active.svg'
import Home from '../../assets/icons/home.svg'

import SearchActive from '../../assets/icons/search-active.svg'
import Search from '../../assets/icons/search.svg'

import InsightsActive from '../../assets/icons/insights-active.svg'
import Insights from '../../assets/icons/insights.svg'

import ProfileActive from '../../assets/icons/profile-active.svg'
import Profile from '../../assets/icons/profile.svg'

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          paddingTop: 6, 
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) =>
            focused ? (
              <HomeActive width={24} height={24} />
            ) : (
              <Home width={24} height={24} />
            ),
        }}
      />

      <Tabs.Screen
        name="search"
        options={{
          title: 'Discover',
          tabBarIcon: ({ focused }) =>
            focused ? (
              <SearchActive width={24} height={24} />
            ) : (
              <Search width={24} height={24} />
            ),
        }}
      />

      <Tabs.Screen
        name="create"
        options={{
          title: 'Create',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'add-circle' : 'add-circle-outline'}
              size={24}
              color={focused ? '#111' : '#666'}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="insights"
        options={{
          title: 'Insights',
          tabBarIcon: ({ focused }) =>
            focused ? (
              <InsightsActive width={24} height={24} />
            ) : (
              <Insights width={24} height={24} />
            ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused }) =>
            focused ? (
              <ProfileActive width={24} height={24} />
            ) : (
              <Profile width={24} height={24} />
            ),
        }}
      />
    </Tabs>
  )
}