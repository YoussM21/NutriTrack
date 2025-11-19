import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Alert, View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Login } from './auth/Login';
import { Signup } from './auth/Signup';
import { NutritionDashboard } from './dashboard/NutritionDashboard';

type AuthScreen = 'login' | 'signup' | 'authenticated';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<AuthScreen>('authenticated'); // Start with dashboard for testing

  // Mock data for the dashboard
  const mockDailyStats = {
    consumed: {
      calories: 1850,
      protein: 140,
      carbs: 200,
      fat: 65,
    },
    goals: {
      calories: 2000,
      protein: 150,
      carbs: 250,
      fat: 65,
    },
    expenditure: 450,
  };

  const mockWeeklyData = [
    { day: 'Mon', calories: 1900, expenditure: 450 },
    { day: 'Tue', calories: 2050, expenditure: 500 },
    { day: 'Wed', calories: 1800, expenditure: 400 },
    { day: 'Thu', calories: 1950, expenditure: 480 },
    { day: 'Fri', calories: 2100, expenditure: 550 },
    { day: 'Sat', calories: 1750, expenditure: 350 },
    { day: 'Sun', calories: 1850, expenditure: 450 },
  ];

  const handleLogin = (email: string, password: string) => {
    // Simulate successful login
    Alert.alert(
      'Login Success',
      `Welcome back! Email: ${email}`,
      [
        {
          text: 'OK',
          onPress: () => setCurrentScreen('authenticated'),
        },
      ]
    );
  };

  const handleSignup = (email: string, password: string, name: string, plan: 'free' | 'pro' | 'premium') => {
    // Simulate successful signup
    Alert.alert(
      'Signup Success',
      `Account created!\nName: ${name}\nEmail: ${email}\nPlan: ${plan}`,
      [
        {
          text: 'OK',
          onPress: () => setCurrentScreen('authenticated'),
        },
      ]
    );
  };

  if (currentScreen === 'authenticated') {
    return (
      <View style={styles.container}>
        <StatusBar style="auto" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>NutriTrack</Text>
          <TouchableOpacity 
            onPress={() => setCurrentScreen('login')}
            style={styles.logoutButton}
          >
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
        <NutritionDashboard 
          dailyStats={mockDailyStats}
          weeklyData={mockWeeklyData}
        />
      </View>
    );
  }

  if (currentScreen === 'signup') {
    return (
      <Signup
        onSignup={handleSignup}
        onNavigateToLogin={() => setCurrentScreen('login')}
        onBack={() => setCurrentScreen('login')}
      />
    );
  }

  return (
    <Login
      onLogin={handleLogin}
      onNavigateToSignup={() => setCurrentScreen('signup')}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 50,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#ececf0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#030213',
  },
  logoutButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#ececf0',
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#030213',
  },
});
