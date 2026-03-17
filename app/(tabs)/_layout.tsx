import FontAwesome from '@expo/vector-icons/FontAwesome';
import { router, Tabs } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { ExpenseProvider } from '@/context/ExpenseContext';

function HomeButton({ color }: { color: string }) {
  return (
    <TouchableOpacity
      onPress={() => router.replace('/home')}
      style={{ paddingHorizontal: 16, paddingVertical: 8 }}>
      <FontAwesome name="home" size={26} color={color} />
    </TouchableOpacity>
  );
}

function ScreenLabel({ name, color }: { name: string; color: string }) {
  return (
    <Text style={[styles.screenLabel, { color }]}>{name}</Text>
  );
}

function AppTitle() {
  return (
    <Text style={styles.titleText}>Karapakkam Boys</Text>
  );
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <ExpenseProvider>
      <Tabs
        initialRouteName="home"
        screenOptions={{
          tabBarStyle: { display: 'none' },
          headerStyle: { backgroundColor: colors.tint },
          headerTintColor: '#fff',
          headerShown: true,
          headerTitle: () => <AppTitle />,
          headerTitleAlign: 'center',
        }}>
        <Tabs.Screen
          name="home"
          options={{
            headerLeft: () => null,
            headerRight: () => null,
          }}
        />
        <Tabs.Screen
          name="index"
          options={{ href: null }}
        />
        <Tabs.Screen
          name="add-expense"
          options={{
            headerLeft: ({ tintColor }) => (
              <ScreenLabel name="Add Expense" color={tintColor ?? '#fff'} />
            ),
            headerRight: ({ tintColor }) => <HomeButton color={tintColor ?? '#fff'} />,
          }}
        />
        <Tabs.Screen
          name="two"
          options={{
            headerLeft: ({ tintColor }) => (
              <ScreenLabel name="Daily View" color={tintColor ?? '#fff'} />
            ),
            headerRight: ({ tintColor }) => <HomeButton color={tintColor ?? '#fff'} />,
          }}
        />
        <Tabs.Screen
          name="three"
          options={{
            headerLeft: ({ tintColor }) => (
              <ScreenLabel name="Monthly Summary" color={tintColor ?? '#fff'} />
            ),
            headerRight: ({ tintColor }) => <HomeButton color={tintColor ?? '#fff'} />,
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            headerLeft: ({ tintColor }) => (
              <ScreenLabel name="Manage Categories" color={tintColor ?? '#fff'} />
            ),
            headerRight: ({ tintColor }) => <HomeButton color={tintColor ?? '#fff'} />,
          }}
        />
      </Tabs>
    </ExpenseProvider>
  );
}

const styles = StyleSheet.create({
  titleText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  screenLabel: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.5,
    paddingHorizontal: 16,
  },
});
