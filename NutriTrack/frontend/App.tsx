import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, TouchableOpacity, Text, StyleSheet, Modal, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Login } from './auth/Login';
import { Signup } from './auth/Signup';
import { NutritionDashboard } from './dashboard/NutritionDashboard';
import { CameraCapture } from './meal-logging/CameraCapture';
import { FoodDetectionResults } from './meal-logging/FoodDetectionResults';
import { MealConfirmation } from './meal-logging/MealConfirmation';
import { ProductDetails } from './meal-logging/ProductDetails';
import { BarcodeScanner } from './meal-logging/BarcodeScanner';

type AuthScreen = 'login' | 'signup' | 'authenticated';
type MealLoggingScreen = 'camera' | 'detection' | 'confirmation' | 'barcode' | 'product' | null;

interface DetectedFood {
  id: string;
  name: string;
  portion: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: number;
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<AuthScreen>('login');
  const [showMealLogger, setShowMealLogger] = useState(false);
  const [mealLoggingScreen, setMealLoggingScreen] = useState<MealLoggingScreen>(null);
  const [capturedImage, setCapturedImage] = useState<string>('');
  const [detectedFoods, setDetectedFoods] = useState<DetectedFood[]>([]);

  // Mock data for the dashboard
  const [dailyStats, setDailyStats] = useState({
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
  });

  const mockWeeklyData = [
    { day: 'Mon', calories: 1900, expenditure: 450 },
    { day: 'Tue', calories: 2050, expenditure: 500 },
    { day: 'Wed', calories: 1800, expenditure: 400 },
    { day: 'Thu', calories: 1950, expenditure: 480 },
    { day: 'Fri', calories: 2100, expenditure: 550 },
    { day: 'Sat', calories: 1750, expenditure: 350 },
    { day: 'Sun', calories: 1850, expenditure: 450 },
  ];

  // Mock product data
  const mockProduct = {
    barcode: '012345678901',
    name: 'Organic Protein Bar',
    brand: 'NutriBrand',
    servingSize: '1 bar (60g)',
    servingsPerContainer: 12,
    calories: 200,
    protein: 20,
    carbs: 24,
    fat: 6,
    fiber: 4,
    sodium: 140,
    imageUrl: 'https://via.placeholder.com/150',
  };

  // Auth Handlers - FIXED: Alert with cancelable: false
  const handleLogin = (email: string, password: string) => {
    Alert.alert(
      'Login Success',
      `Welcome back! Email: ${email}`,
      [
        {
          text: 'OK',
          onPress: () => setCurrentScreen('authenticated'),
        },
      ],
      { 
        cancelable: false  // KEY FIX: User must press OK to dismiss
      }
    );
  };

  const handleSignup = (email: string, password: string, name: string, plan: 'free' | 'pro' | 'premium') => {
    Alert.alert(
      'Signup Success',
      `Account created!\nName: ${name}\nEmail: ${email}\nPlan: ${plan}`,
      [
        {
          text: 'OK',
          onPress: () => setCurrentScreen('authenticated'),
        },
      ],
      { 
        cancelable: false  // KEY FIX: User must press OK to dismiss
      }
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          onPress: () => {
            setCurrentScreen('login');
            // Reset meal logging state
            setShowMealLogger(false);
            setMealLoggingScreen(null);
            setCapturedImage('');
            setDetectedFoods([]);
          },
          style: 'destructive',
        },
      ]
    );
  };

  // Meal Logging Handlers
  const handleOpenMealLogger = () => {
    setShowMealLogger(true);
    setMealLoggingScreen('camera');
  };

  const handleCloseMealLogger = () => {
    setShowMealLogger(false);
    setMealLoggingScreen(null);
    setCapturedImage('');
    setDetectedFoods([]);
  };

  const handleImageCaptured = (imageUri: string) => {
    setCapturedImage(imageUri);
    
    // Simulate AI detection - in real app, call your AI service here
    const mockDetectedFoods: DetectedFood[] = [
      {
        id: '1',
        name: 'Grilled Chicken Breast',
        portion: '150g',
        calories: 240,
        protein: 45,
        carbs: 0,
        fat: 5,
        confidence: 0.95,
      },
      {
        id: '2',
        name: 'Brown Rice',
        portion: '1 cup',
        calories: 215,
        protein: 5,
        carbs: 45,
        fat: 2,
        confidence: 0.88,
      },
      {
        id: '3',
        name: 'Steamed Broccoli',
        portion: '1 cup',
        calories: 55,
        protein: 4,
        carbs: 11,
        fat: 0.5,
        confidence: 0.92,
      },
    ];
    
    setDetectedFoods(mockDetectedFoods);
    setMealLoggingScreen('detection');
  };

  const handleSaveMeal = (foods: DetectedFood[]) => {
    setDetectedFoods(foods);
    setMealLoggingScreen('confirmation');
  };

  const handleMealConfirm = (nutrition: any, mealName: string) => {
    // Update daily stats
    setDailyStats(prev => ({
      ...prev,
      consumed: {
        calories: prev.consumed.calories + nutrition.calories,
        protein: prev.consumed.protein + nutrition.protein,
        carbs: prev.consumed.carbs + nutrition.carbs,
        fat: prev.consumed.fat + nutrition.fat,
      },
    }));

    // Close meal logger
    handleCloseMealLogger();

    // Show success alert (non-blocking since we already navigated)
    setTimeout(() => {
      Alert.alert(
        'Meal Added!',
        `${mealName} has been added to your daily log.`,
        [{ text: 'OK' }]
      );
    }, 300);
  };

  const handleBarcodeScanned = (barcode: string) => {
    console.log('Barcode scanned:', barcode);
    // In real app, fetch product from database
    setMealLoggingScreen('product');
  };

  const handleAddToMeal = (product: any, servings: number) => {
    const totalNutrition = {
      calories: Math.round(product.calories * servings),
      protein: Math.round(product.protein * servings * 10) / 10,
      carbs: Math.round(product.carbs * servings * 10) / 10,
      fat: Math.round(product.fat * servings * 10) / 10,
    };

    // Update daily stats
    setDailyStats(prev => ({
      ...prev,
      consumed: {
        calories: prev.consumed.calories + totalNutrition.calories,
        protein: prev.consumed.protein + totalNutrition.protein,
        carbs: prev.consumed.carbs + totalNutrition.carbs,
        fat: prev.consumed.fat + totalNutrition.fat,
      },
    }));

    // Close meal logger
    handleCloseMealLogger();

    // Show success alert (non-blocking since we already navigated)
    setTimeout(() => {
      Alert.alert(
        'Product Added!',
        `${product.name} has been added to your daily log.`,
        [{ text: 'OK' }]
      );
    }, 300);
  };

  // Render Login Screen
  if (currentScreen === 'login') {
    return (
      <>
        <StatusBar style="auto" />
        <Login
          onLogin={handleLogin}
          onNavigateToSignup={() => setCurrentScreen('signup')}
        />
      </>
    );
  }

  // Render Signup Screen
  if (currentScreen === 'signup') {
    return (
      <>
        <StatusBar style="auto" />
        <Signup
          onSignup={handleSignup}
          onNavigateToLogin={() => setCurrentScreen('login')}
          onBack={() => setCurrentScreen('login')}
        />
      </>
    );
  }

  // Render Dashboard (Authenticated)
  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>NutriTrack</Text>
        <TouchableOpacity 
          onPress={handleLogout}
          style={styles.logoutButton}
        >
          <Ionicons name="log-out-outline" size={16} color="#030213" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <NutritionDashboard 
        dailyStats={dailyStats}
        weeklyData={mockWeeklyData}
      />

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={handleOpenMealLogger}
        activeOpacity={0.8}
      >
        <Ionicons name="camera" size={24} color="#FFF" />
      </TouchableOpacity>

      {/* Meal Logger Modal */}
      <Modal
        visible={showMealLogger}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleCloseMealLogger}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Log Meal</Text>
            <TouchableOpacity onPress={handleCloseMealLogger}>
              <Ionicons name="close" size={24} color="#030213" />
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            {mealLoggingScreen === 'camera' && (
              <CameraCapture
                onImageCaptured={handleImageCaptured}
                onBarcodeMode={() => setMealLoggingScreen('barcode')}
                onCancel={handleCloseMealLogger}
              />
            )}

            {mealLoggingScreen === 'detection' && capturedImage && (
              <FoodDetectionResults
                imageUrl={capturedImage}
                detectedFoods={detectedFoods}
                onSave={handleSaveMeal}
                onCancel={() => setMealLoggingScreen('camera')}
              />
            )}

            {mealLoggingScreen === 'confirmation' && (
              <MealConfirmation
                mealName="Meal"
                servings={1}
                nutrition={detectedFoods.reduce(
                  (acc, food) => ({
                    calories: acc.calories + food.calories,
                    protein: acc.protein + food.protein,
                    carbs: acc.carbs + food.carbs,
                    fat: acc.fat + food.fat,
                  }),
                  { calories: 0, protein: 0, carbs: 0, fat: 0 }
                )}
                imageUrl={capturedImage}
                onConfirm={handleMealConfirm}
                onCancel={() => setMealLoggingScreen('detection')}
              />
            )}

            {mealLoggingScreen === 'barcode' && (
              <BarcodeScanner
                onBarcodeScanned={handleBarcodeScanned}
                onCancel={() => setMealLoggingScreen('camera')}
              />
            )}

            {mealLoggingScreen === 'product' && (
              <ProductDetails
                product={mockProduct}
                onAddToMeal={handleAddToMeal}
                onCancel={() => setMealLoggingScreen('barcode')}
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#ececf0',
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#030213',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3b82f6',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 50,
    borderBottomWidth: 1,
    borderBottomColor: '#ececf0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#030213',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
});