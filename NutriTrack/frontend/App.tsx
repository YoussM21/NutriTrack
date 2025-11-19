import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  StyleSheet, 
  Modal, 
  Alert, 
  Image,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Login } from './auth/Login';
import { Signup } from './auth/Signup';
import { NutritionDashboard } from './dashboard/NutritionDashboard';
import { CameraCapture } from './meal-logging/CameraCapture';
import { FoodDetectionResults } from './meal-logging/FoodDetectionResults';
import { MealConfirmation } from './meal-logging/MealConfirmation';
import { ProductDetails } from './meal-logging/ProductDetails';
import { BarcodeScanner } from './meal-logging/BarcodeScanner';
import { DetailedNutritionReport } from './reports/DetailedNutritionReport';
import { MealHistory } from './history/MealHistory';
import { Tabs, TabsContent } from './components/ui/tabs';
import { Card } from './components/ui/card';
import { Button } from './components/ui/button';
import { Badge } from './components/ui/badge';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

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

interface DetailedNutrition {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  saturatedFat?: number;
  transFat?: number;
  cholesterol?: number;
  sodium?: number;
  potassium?: number;
  vitaminA?: number;
  vitaminC?: number;
  calcium?: number;
  iron?: number;
  vitaminD?: number;
  vitaminB12?: number;
}

interface Meal {
  id: string;
  imageUrl: string;
  time: string;
  foods: string[];
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  date: string;
  detailedNutrition?: DetailedNutrition;
}

interface Product {
  barcode: string;
  name: string;
  brand: string;
  servingSize: string;
  servingsPerContainer: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sodium: number;
  imageUrl?: string;
}

interface UserData {
  name: string;
  email: string;
  plan: 'free' | 'pro' | 'premium';
}

export default function App() {
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authView, setAuthView] = useState<'login' | 'signup'>('login');
  const [user, setUser] = useState<UserData | null>(null);

  // App state
  const [activeTab, setActiveTab] = useState('log');
  const [isCapturing, setIsCapturing] = useState(false);
  const [isScanningBarcode, setIsScanningBarcode] = useState(false);
  const [analyzingImage, setAnalyzingImage] = useState<string | null>(null);
  const [detectedFoods, setDetectedFoods] = useState<DetectedFood[]>([]);
  const [scannedProduct, setScannedProduct] = useState<Product | null>(null);
  const [confirmingMeal, setConfirmingMeal] = useState<{
    name: string;
    servings: number;
    nutrition: DetailedNutrition;
    imageUrl?: string;
  } | null>(null);
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);
  const [meals, setMeals] = useState<Meal[]>([
    {
      id: '1',
      imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzYWxhZCUyMGJvd2x8ZW58MXx8fHwxNzU5OTM0NzA2fDA&ixlib=rb-4.1.0&q=80&w=1080',
      time: '12:30 PM',
      foods: ['Chicken Salad', 'Avocado', 'Cherry Tomatoes'],
      calories: 450,
      protein: 35,
      carbs: 25,
      fat: 22,
      date: new Date().toISOString().split('T')[0],
      detailedNutrition: {
        calories: 450,
        protein: 35,
        carbs: 25,
        fat: 22,
        fiber: 8,
        sugar: 6,
        saturatedFat: 4,
        transFat: 0,
        cholesterol: 85,
        sodium: 420,
        potassium: 890,
        vitaminA: 45,
        vitaminC: 65,
        calcium: 8,
        iron: 15,
        vitaminD: 2,
      }
    },
    {
      id: '2',
      imageUrl: 'https://images.unsplash.com/photo-1699294049916-05caf7277f7f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxicmVha2Zhc3QlMjB0b2FzdHxlbnwxfHx8fDE3NjAwMzg5Mjd8MA&ixlib=rb-4.1.0&q=80&w=1080',
      time: '8:15 AM',
      foods: ['Avocado Toast', 'Eggs', 'Tomatoes'],
      calories: 380,
      protein: 18,
      carbs: 35,
      fat: 18,
      date: new Date().toISOString().split('T')[0],
      detailedNutrition: {
        calories: 380,
        protein: 18,
        carbs: 35,
        fat: 18,
        fiber: 10,
        sugar: 4,
        saturatedFat: 5,
        transFat: 0,
        cholesterol: 372,
        sodium: 380,
        potassium: 720,
        vitaminA: 20,
        vitaminC: 25,
        calcium: 10,
        iron: 12,
        vitaminD: 8,
        vitaminB12: 25,
      }
    },
    {
      id: '3',
      imageUrl: 'https://images.unsplash.com/photo-1641301547846-2cf73f58fdca?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoZWFsdGh5JTIwZm9vZCUyMG1lYWx8ZW58MXx8fHwxNzU5OTQ5NjQyfDA&ixlib=rb-4.1.0&q=80&w=1080',
      time: '6:45 PM',
      foods: ['Grilled Salmon', 'Quinoa', 'Broccoli'],
      calories: 520,
      protein: 42,
      carbs: 45,
      fat: 16,
      date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      detailedNutrition: {
        calories: 520,
        protein: 42,
        carbs: 45,
        fat: 16,
        fiber: 9,
        sugar: 3,
        saturatedFat: 3,
        transFat: 0,
        cholesterol: 78,
        sodium: 580,
        potassium: 1250,
        vitaminA: 30,
        vitaminC: 120,
        calcium: 12,
        iron: 18,
        vitaminD: 75,
        vitaminB12: 180,
      }
    },
  ]);

  // Mock AI food detection
  const mockFoodDetection = (imageUrl: string): DetectedFood[] => {
    const mockFoods = [
      { name: 'Grilled Chicken Breast', portion: '150g', calories: 248, protein: 47, carbs: 0, fat: 6, confidence: 0.92 },
      { name: 'Brown Rice', portion: '1 cup', calories: 216, protein: 5, carbs: 45, fat: 2, confidence: 0.88 },
      { name: 'Steamed Broccoli', portion: '1 cup', calories: 55, protein: 4, carbs: 11, fat: 1, confidence: 0.85 },
      { name: 'Mixed Green Salad', portion: '2 cups', calories: 35, protein: 2, carbs: 7, fat: 0, confidence: 0.79 },
    ];
    
    // Randomly select 2-4 items
    const numItems = Math.floor(Math.random() * 3) + 2;
    const selectedFoods = mockFoods
      .sort(() => Math.random() - 0.5)
      .slice(0, numItems)
      .map((food, index) => ({ ...food, id: `food-${Date.now()}-${index}` }));
    
    return selectedFoods;
  };

  // Mock barcode lookup database
  const mockBarcodeDatabase: Record<string, Product> = {
    '012345678901': {
      barcode: '012345678901',
      name: 'Organic Whole Grain Oats',
      brand: 'Nature\'s Best',
      servingSize: '1/2 cup (40g)',
      servingsPerContainer: 30,
      calories: 150,
      protein: 5,
      carbs: 27,
      fat: 3,
      fiber: 4,
      sodium: 0,
      imageUrl: 'https://images.unsplash.com/photo-1517697471339-4aa32003c11a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYWNrYWdlZCUyMGZvb2QlMjBwcm9kdWN0fGVufDF8fHx8MTc2MDAzOTAyMHww&ixlib=rb-4.1.0&q=80&w=1080',
    },
    '098765432109': {
      barcode: '098765432109',
      name: 'Greek Yogurt - Vanilla',
      brand: 'Pro Protein',
      servingSize: '1 container (170g)',
      servingsPerContainer: 1,
      calories: 140,
      protein: 15,
      carbs: 16,
      fat: 2.5,
      fiber: 0,
      sodium: 65,
    },
    '013579246801': {
      barcode: '013579246801',
      name: 'Protein Bar - Chocolate Peanut',
      brand: 'FitBar',
      servingSize: '1 bar (60g)',
      servingsPerContainer: 1,
      calories: 200,
      protein: 20,
      carbs: 22,
      fat: 7,
      fiber: 3,
      sodium: 150,
    },
  };

  const lookupBarcode = (barcode: string): Product | null => {
    // Check our mock database
    if (mockBarcodeDatabase[barcode]) {
      return mockBarcodeDatabase[barcode];
    }
    
    // Generate a random product for demo purposes
    const brands = ['HealthyChoice', 'Nature\'s Best', 'FitFoods', 'Organic Valley', 'Pure Life'];
    const productTypes = [
      { name: 'Almond Butter', cal: 190, protein: 7, carbs: 7, fat: 16, fiber: 3, serving: '2 tbsp (32g)' },
      { name: 'Protein Shake', cal: 160, protein: 30, carbs: 5, fat: 3, fiber: 1, serving: '1 bottle (325ml)' },
      { name: 'Granola', cal: 140, protein: 3, carbs: 24, fat: 4, fiber: 3, serving: '1/3 cup (30g)' },
      { name: 'Energy Bar', cal: 210, protein: 10, carbs: 26, fat: 8, fiber: 4, serving: '1 bar (55g)' },
    ];
    
    const randomProduct = productTypes[Math.floor(Math.random() * productTypes.length)];
    const randomBrand = brands[Math.floor(Math.random() * brands.length)];
    
    return {
      barcode,
      name: randomProduct.name,
      brand: randomBrand,
      servingSize: randomProduct.serving,
      servingsPerContainer: Math.floor(Math.random() * 10) + 1,
      calories: randomProduct.cal,
      protein: randomProduct.protein,
      carbs: randomProduct.carbs,
      fat: randomProduct.fat,
      fiber: randomProduct.fiber,
      sodium: Math.floor(Math.random() * 200),
    };
  };

  // Auth handlers
  const handleLogin = (email: string, password: string, name: string, plan: 'free' | 'pro' | 'premium') => {
    // Mock login - in production, this would call an API
    setUser({
      name,
      email,
      plan,
    });
    setIsAuthenticated(true);
  };

  const handleSignup = (email: string, password: string, name: string, plan: 'free' | 'pro' | 'premium') => {
    // Mock signup - in production, this would call an API
    setUser({
      name,
      email,
      plan,
    });
    setIsAuthenticated(true);
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Sign Out',
          onPress: () => {
            setIsAuthenticated(false);
            setUser(null);
            setActiveTab('log');
            setIsCapturing(false);
            setIsScanningBarcode(false);
            setAnalyzingImage(null);
            setDetectedFoods([]);
            setScannedProduct(null);
            setConfirmingMeal(null);
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleImageCaptured = (imageUrl: string) => {
    setAnalyzingImage(imageUrl);
    setIsCapturing(false);
    
    // Simulate AI processing
    setTimeout(() => {
      const foods = mockFoodDetection(imageUrl);
      setDetectedFoods(foods);
    }, 1500);
  };

  const handleSaveMeal = (foods: DetectedFood[]) => {
    const totalNutrition = foods.reduce(
      (acc, food) => ({
        calories: acc.calories + food.calories,
        protein: acc.protein + food.protein,
        carbs: acc.carbs + food.carbs,
        fat: acc.fat + food.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
    // Generate estimated detailed nutrition based on macros
    const detailedNutrition: DetailedNutrition = {
      ...totalNutrition,
      fiber: Math.round(totalNutrition.carbs * 0.15),
      sugar: Math.round(totalNutrition.carbs * 0.2),
      saturatedFat: Math.round(totalNutrition.fat * 0.3),
      transFat: 0,
      cholesterol: Math.round(totalNutrition.protein * 2),
      sodium: Math.round(totalNutrition.calories * 0.5),
      potassium: Math.round(totalNutrition.calories * 1.5),
      vitaminA: Math.floor(Math.random() * 60) + 10,
      vitaminC: Math.floor(Math.random() * 80) + 20,
      calcium: Math.floor(Math.random() * 20) + 5,
      iron: Math.floor(Math.random() * 25) + 5,
      vitaminD: Math.floor(Math.random() * 30) + 2,
    };

    const newMeal: Meal = {
      id: `meal-${Date.now()}`,
      imageUrl: analyzingImage!,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      foods: foods.map(f => f.name),
      ...totalNutrition,
      date: new Date().toISOString().split('T')[0],
      detailedNutrition,
    };

    setMeals([newMeal, ...meals]);
    setAnalyzingImage(null);
    setDetectedFoods([]);
    setActiveTab('history');
  };

  const handleDeleteMeal = (id: string) => {
    setMeals(meals.filter(m => m.id !== id));
  };

  const handleBarcodeScanned = (barcode: string) => {
    setIsScanningBarcode(false);
    
    // Look up product in database
    const product = lookupBarcode(barcode);
    if (product) {
      setScannedProduct(product);
    }
  };

  const handleProductContinue = (product: Product, servings: number) => {
    // Show confirmation page instead of directly adding to meals
    const totalNutrition = {
      calories: Math.round(product.calories * servings),
      protein: Math.round(product.protein * servings * 10) / 10,
      carbs: Math.round(product.carbs * servings * 10) / 10,
      fat: Math.round(product.fat * servings * 10) / 10,
      fiber: Math.round((product.fiber || 0) * servings * 10) / 10,
      sodium: Math.round((product.sodium || 0) * servings),
      sugar: Math.round((product.carbs * 0.3) * servings * 10) / 10,
    };

    setConfirmingMeal({
      name: `${product.brand} ${product.name}`,
      servings,
      nutrition: totalNutrition,
      imageUrl: product.imageUrl,
    });
    setScannedProduct(null);
  };

  const handleMealConfirm = (nutrition: DetailedNutrition, mealName: string) => {
    // Generate full detailed nutrition
    const detailedNutrition: DetailedNutrition = {
      ...nutrition,
      saturatedFat: nutrition.saturatedFat || Math.round(nutrition.fat * 0.35),
      transFat: 0,
      cholesterol: Math.round(nutrition.protein * 1.5),
      potassium: Math.round(nutrition.calories * 1.2),
      vitaminA: Math.floor(Math.random() * 40) + 5,
      vitaminC: Math.floor(Math.random() * 30) + 5,
      calcium: Math.floor(Math.random() * 25) + 5,
      iron: Math.floor(Math.random() * 20) + 5,
      vitaminD: Math.floor(Math.random() * 25) + 2,
    };

    const newMeal: Meal = {
      id: `meal-${Date.now()}`,
      imageUrl: confirmingMeal?.imageUrl || 'https://images.unsplash.com/photo-1517697471339-4aa32003c11a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYWNrYWdlZCUyMGZvb2QlMjBwcm9kdWN0fGVufDF8fHx8MTc2MDAzOTAyMHww&ixlib=rb-4.1.0&q=80&w=1080',
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      foods: [mealName],
      calories: nutrition.calories,
      protein: nutrition.protein,
      carbs: nutrition.carbs,
      fat: nutrition.fat,
      date: new Date().toISOString().split('T')[0],
      detailedNutrition,
    };

    setMeals([newMeal, ...meals]);
    setConfirmingMeal(null);
    setActiveTab('history');
  };

  const handleCancel = () => {
    setIsCapturing(false);
    setIsScanningBarcode(false);
    setAnalyzingImage(null);
    setDetectedFoods([]);
    setScannedProduct(null);
    setConfirmingMeal(null);
  };

  // Calculate daily stats
  const today = new Date().toISOString().split('T')[0];
  const todayMeals = meals.filter(m => m.date === today);
  const dailyConsumed = todayMeals.reduce(
    (acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.protein,
      carbs: acc.carbs + meal.carbs,
      fat: acc.fat + meal.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const dailyStats = {
    consumed: dailyConsumed,
    goals: {
      calories: 2200,
      protein: 150,
      carbs: 250,
      fat: 70,
    },
    expenditure: 2400, // Mock expenditure from activity tracking
  };

  // Weekly data for charts
  const weeklyData = [
    { day: 'Mon', calories: 2100, expenditure: 2300 },
    { day: 'Tue', calories: 1950, expenditure: 2500 },
    { day: 'Wed', calories: 2300, expenditure: 2200 },
    { day: 'Thu', calories: 2050, expenditure: 2400 },
    { day: 'Fri', calories: 2200, expenditure: 2350 },
    { day: 'Sat', calories: 1850, expenditure: 2100 },
    { day: 'Sun', calories: dailyConsumed.calories, expenditure: dailyStats.expenditure },
  ];

  // Show auth screens if not authenticated
  if (!isAuthenticated) {
    if (authView === 'login') {
      return (
        <>
          <StatusBar style="auto" />
          <Login
            onLogin={handleLogin}
            onNavigateToSignup={() => setAuthView('signup')}
          />
        </>
      );
    } else {
      return (
        <>
          <StatusBar style="auto" />
          <Signup
            onSignup={handleSignup}
            onNavigateToLogin={() => setAuthView('login')}
          />
        </>
      );
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>NutriTrack</Text>
        <Badge variant="secondary">
          {user?.plan === 'premium' ? 'Premium' : user?.plan === 'pro' ? 'Pro' : 'Free'}
        </Badge>
      </View>

      {/* Main Content */}
      <ScrollView style={styles.mainContent} contentContainerStyle={styles.mainContentContainer}>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <View style={styles.tabsList}>
            <TouchableOpacity
              onPress={() => setActiveTab('log')}
              style={[styles.tabTrigger, activeTab === 'log' && styles.tabTriggerActive]}
              activeOpacity={0.7}
            >
              <Ionicons name="camera" size={20} color={activeTab === 'log' ? '#030213' : '#717182'} />
              <Text style={[styles.tabLabel, activeTab === 'log' && styles.tabLabelActive]}>Log</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setActiveTab('history')}
              style={[styles.tabTrigger, activeTab === 'history' && styles.tabTriggerActive]}
              activeOpacity={0.7}
            >
              <Ionicons name="time" size={20} color={activeTab === 'history' ? '#030213' : '#717182'} />
              <Text style={[styles.tabLabel, activeTab === 'history' && styles.tabLabelActive]}>History</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setActiveTab('dashboard')}
              style={[styles.tabTrigger, activeTab === 'dashboard' && styles.tabTriggerActive]}
              activeOpacity={0.7}
            >
              <Ionicons name="bar-chart" size={20} color={activeTab === 'dashboard' ? '#030213' : '#717182'} />
              <Text style={[styles.tabLabel, activeTab === 'dashboard' && styles.tabLabelActive]}>Stats</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setActiveTab('profile')}
              style={[styles.tabTrigger, activeTab === 'profile' && styles.tabTriggerActive]}
              activeOpacity={0.7}
            >
              <Ionicons name="person" size={20} color={activeTab === 'profile' ? '#030213' : '#717182'} />
              <Text style={[styles.tabLabel, activeTab === 'profile' && styles.tabLabelActive]}>Profile</Text>
            </TouchableOpacity>
          </View>

          {/* Log Tab */}
          <TabsContent value="log">
            {!isCapturing && !analyzingImage && !isScanningBarcode && !scannedProduct && !confirmingMeal ? (
              <View style={styles.logTabContent}>
                <Card style={styles.logCard}>
                  <Ionicons name="camera" size={64} color="#717182" style={styles.logIcon} />
                  <Text style={styles.logTitle}>Log Your Meal</Text>
                  <Text style={styles.logDescription}>
                    Capture a photo of your meal and let AI analyze the nutritional content
                  </Text>
                  <Button size="lg" onPress={() => setIsCapturing(true)} style={styles.addMealButton}>
                    <Ionicons name="add" size={20} color="#FFF" style={{ marginRight: 8 }} />
                    <Text style={styles.addMealButtonText}>Add Meal</Text>
                  </Button>
                </Card>

                {todayMeals.length > 0 && (
                  <View style={styles.recentMealsContainer}>
                    <Text style={styles.recentMealsTitle}>Recent Meals</Text>
                    <View style={styles.recentMealsList}>
                      {todayMeals.slice(0, 3).map(meal => (
                        <TouchableOpacity 
                          key={meal.id} 
                          onPress={() => setActiveTab('history')}
                          activeOpacity={0.7}
                        >
                          <Card style={styles.recentMealCard}>
                            <View style={styles.recentMealContent}>
                              <Image 
                                source={{ uri: meal.imageUrl }} 
                                style={styles.recentMealImage}
                              />
                              <View style={styles.recentMealInfo}>
                                <Text style={styles.recentMealName}>{meal.foods[0]}</Text>
                                <Text style={styles.recentMealTime}>{meal.time}</Text>
                              </View>
                              <View style={styles.recentMealCalories}>
                                <Text style={styles.recentMealCaloriesValue}>{meal.calories}</Text>
                                <Text style={styles.recentMealCaloriesLabel}>kcal</Text>
                              </View>
                            </View>
                          </Card>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                )}
              </View>
            ) : confirmingMeal ? (
              <MealConfirmation
                mealName={confirmingMeal.name}
                servings={confirmingMeal.servings}
                nutrition={confirmingMeal.nutrition}
                imageUrl={confirmingMeal.imageUrl}
                onConfirm={handleMealConfirm}
                onCancel={handleCancel}
              />
            ) : isScanningBarcode ? (
              <BarcodeScanner
                onBarcodeScanned={handleBarcodeScanned}
                onCancel={handleCancel}
              />
            ) : scannedProduct ? (
              <ScrollView style={styles.productDetailsContainer}>
                <Card style={styles.productCard}>
                  <View style={styles.productHeader}>
                    {scannedProduct.imageUrl ? (
                      <Image 
                        source={{ uri: scannedProduct.imageUrl }} 
                        style={styles.productImage}
                      />
                    ) : (
                      <View style={[styles.productImage, styles.productImagePlaceholder]}>
                        <Ionicons name="camera" size={48} color="#717182" />
                      </View>
                    )}
                    
                    <View style={styles.productInfo}>
                      <Badge variant="outline" style={styles.productBrand}>
                        {scannedProduct.brand}
                      </Badge>
                      <Text style={styles.productName}>{scannedProduct.name}</Text>
                      <Text style={styles.productServingSize}>
                        {scannedProduct.servingSize}
                      </Text>
                    </View>
                  </View>
                </Card>

                <Card style={styles.productNutritionCard}>
                  <Text style={styles.productNutritionTitle}>Quick Nutrition Facts</Text>
                  <View style={styles.productNutritionGrid}>
                    <View style={styles.productNutritionItem}>
                      <Text style={styles.productNutritionValue}>{scannedProduct.calories}</Text>
                      <Text style={styles.productNutritionLabel}>kcal</Text>
                    </View>
                    <View style={styles.productNutritionItem}>
                      <Text style={styles.productNutritionValue}>{scannedProduct.protein}g</Text>
                      <Text style={styles.productNutritionLabel}>Protein</Text>
                    </View>
                    <View style={styles.productNutritionItem}>
                      <Text style={styles.productNutritionValue}>{scannedProduct.carbs}g</Text>
                      <Text style={styles.productNutritionLabel}>Carbs</Text>
                    </View>
                    <View style={styles.productNutritionItem}>
                      <Text style={styles.productNutritionValue}>{scannedProduct.fat}g</Text>
                      <Text style={styles.productNutritionLabel}>Fat</Text>
                    </View>
                  </View>
                  <Text style={styles.productNutritionNote}>
                    Per serving • {scannedProduct.servingsPerContainer} servings per container
                  </Text>
                </Card>

                <View style={styles.productActions}>
                  <Button variant="outline" onPress={handleCancel} style={styles.productActionButton}>
                    <Text>Cancel</Text>
                  </Button>
                  <Button onPress={() => handleProductContinue(scannedProduct, 1)} style={styles.productActionButton}>
                    <Text style={styles.productActionButtonText}>Continue</Text>
                  </Button>
                </View>
              </ScrollView>
            ) : isCapturing ? (
              <CameraCapture 
                onImageCaptured={handleImageCaptured}
                onBarcodeMode={() => {
                  setIsCapturing(false);
                  setIsScanningBarcode(true);
                }}
                onCancel={handleCancel}
              />
            ) : analyzingImage && detectedFoods.length === 0 ? (
              <Card style={styles.analyzingCard}>
                <ActivityIndicator size="large" color="#030213" style={styles.analyzingSpinner} />
                <Ionicons name="camera" size={64} color="#717182" style={styles.analyzingIcon} />
                <Text style={styles.analyzingTitle}>Analyzing your meal...</Text>
                <Text style={styles.analyzingDescription}>
                  AI is detecting ingredients and calculating nutrition
                </Text>
              </Card>
            ) : (
              <FoodDetectionResults
                imageUrl={analyzingImage!}
                detectedFoods={detectedFoods}
                onSave={handleSaveMeal}
                onCancel={handleCancel}
              />
            )}
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history">
            <MealHistory 
              meals={meals} 
              onDeleteMeal={handleDeleteMeal}
              onMealClick={(meal) => setSelectedMeal(meal)}
            />
          </TabsContent>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard">
            <NutritionDashboard dailyStats={dailyStats} weeklyData={weeklyData} />
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <ScrollView style={styles.profileContent}>
              <Card style={styles.profileCard}>
                <View style={styles.profileHeader}>
                  <View style={styles.profileAvatar}>
                    <Text style={styles.profileAvatarText}>
                      {user?.name.slice(0, 2).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.profileInfo}>
                    <Text style={styles.profileName}>{user?.name}</Text>
                    <Text style={styles.profileEmail}>{user?.email}</Text>
                  </View>
                </View>
                
                <View style={styles.profileDetails}>
                  <View style={styles.profileDetailRow}>
                    <Text style={styles.profileDetailLabel}>Account Type</Text>
                    <Badge variant="secondary">
                      {user?.plan === 'premium' ? 'Premium' : user?.plan === 'pro' ? 'Pro Member' : 'Free'}
                    </Badge>
                  </View>
                  <View style={styles.profileDetailRow}>
                    <Text style={styles.profileDetailLabel}>Daily Calorie Goal</Text>
                    <Text style={styles.profileDetailValue}>2,200 kcal</Text>
                  </View>
                  <View style={styles.profileDetailRow}>
                    <Text style={styles.profileDetailLabel}>Activity Level</Text>
                    <Text style={styles.profileDetailValue}>Moderately Active</Text>
                  </View>
                  <View style={styles.profileDetailRow}>
                    <Text style={styles.profileDetailLabel}>Meals Logged</Text>
                    <Text style={styles.profileDetailValue}>{meals.length}</Text>
                  </View>
                </View>
              </Card>

              <Card style={styles.macroGoalsCard}>
                <Text style={styles.macroGoalsTitle}>Macro Goals</Text>
                <View style={styles.macroGoalsList}>
                  <View style={styles.macroGoalRow}>
                    <Text style={styles.macroGoalLabel}>Protein</Text>
                    <Text style={styles.macroGoalValue}>150g per day</Text>
                  </View>
                  <View style={styles.macroGoalRow}>
                    <Text style={styles.macroGoalLabel}>Carbohydrates</Text>
                    <Text style={styles.macroGoalValue}>250g per day</Text>
                  </View>
                  <View style={styles.macroGoalRow}>
                    <Text style={styles.macroGoalLabel}>Fat</Text>
                    <Text style={styles.macroGoalValue}>70g per day</Text>
                  </View>
                </View>
              </Card>

              <Card style={styles.settingsCard}>
                <Text style={styles.settingsTitle}>Settings</Text>
                <View style={styles.settingsList}>
                  <Button variant="ghost" style={styles.settingsButton}>
                    <Text style={styles.settingsButtonText}>Notification Preferences</Text>
                  </Button>
                  <Button variant="ghost" style={styles.settingsButton}>
                    <Text style={styles.settingsButtonText}>Units & Measurements</Text>
                  </Button>
                  <Button variant="ghost" style={styles.settingsButton}>
                    <Text style={styles.settingsButtonText}>Privacy & Data</Text>
                  </Button>
                  <Button 
                    variant="ghost" 
                    style={StyleSheet.flatten([styles.settingsButton, styles.signOutButton])}
                    onPress={handleSignOut}
                  >
                    <Text style={StyleSheet.flatten([styles.settingsButtonText, styles.signOutButtonText])}>Sign Out</Text>
                  </Button>
                </View>
              </Card>
            </ScrollView>
          </TabsContent>
        </Tabs>
      </ScrollView>

      {/* Floating Action Button (Mobile) */}
      {activeTab !== 'log' && (
        <TouchableOpacity
          onPress={() => setActiveTab('log')}
          style={styles.fab}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={24} color="#FFF" />
        </TouchableOpacity>
      )}

      {/* Detailed Nutrition Report Modal */}
      {selectedMeal && selectedMeal.detailedNutrition && (
        <DetailedNutritionReport 
          meal={{
            id: selectedMeal.id,
            imageUrl: selectedMeal.imageUrl,
            time: selectedMeal.time,
            foods: selectedMeal.foods,
            date: selectedMeal.date,
            nutrition: selectedMeal.detailedNutrition,
          }}
          onClose={() => setSelectedMeal(null)}
        />
      )}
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
  mainContent: {
    flex: 1,
  },
  mainContentContainer: {
    paddingBottom: 100,
  },
  tabsList: {
    flexDirection: 'row',
    backgroundColor: '#ececf0',
    borderRadius: 12,
    padding: 3,
    margin: 16,
    marginBottom: 16,
  },
  tabTrigger: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 12,
    borderRadius: 12,
  },
  tabTriggerActive: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  tabLabel: {
    fontSize: 12,
    color: '#717182',
  },
  tabLabelActive: {
    color: '#030213',
    fontWeight: '500',
  },
  // Log Tab Styles
  logTabContent: {
    padding: 16,
    gap: 16,
  },
  logCard: {
    padding: 32,
    alignItems: 'center',
  },
  logIcon: {
    marginBottom: 16,
  },
  logTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
    color: '#030213',
  },
  logDescription: {
    fontSize: 14,
    color: '#717182',
    textAlign: 'center',
    marginBottom: 24,
  },
  addMealButton: {
    minWidth: 200,
  },
  addMealButtonText: {
    color: '#FFF',
    fontWeight: '500',
  },
  recentMealsContainer: {
    gap: 12,
  },
  recentMealsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#030213',
  },
  recentMealsList: {
    gap: 12,
  },
  recentMealCard: {
    padding: 16,
  },
  recentMealContent: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  recentMealImage: {
    width: 64,
    height: 64,
    borderRadius: 8,
  },
  recentMealInfo: {
    flex: 1,
  },
  recentMealName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
    color: '#030213',
  },
  recentMealTime: {
    fontSize: 14,
    color: '#717182',
  },
  recentMealCalories: {
    alignItems: 'flex-end',
  },
  recentMealCaloriesValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#030213',
  },
  recentMealCaloriesLabel: {
    fontSize: 12,
    color: '#717182',
  },
  // Product Details Styles
  productDetailsContainer: {
    padding: 16,
  },
  productCard: {
    padding: 24,
    marginBottom: 16,
  },
  productHeader: {
    flexDirection: 'row',
    gap: 16,
  },
  productImage: {
    width: 96,
    height: 96,
    borderRadius: 8,
  },
  productImagePlaceholder: {
    backgroundColor: '#ececf0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  productInfo: {
    flex: 1,
  },
  productBrand: {
    marginBottom: 8,
  },
  productName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: '#030213',
  },
  productServingSize: {
    fontSize: 14,
    color: '#717182',
  },
  productNutritionCard: {
    padding: 24,
    marginBottom: 16,
  },
  productNutritionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#030213',
  },
  productNutritionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
  },
  productNutritionItem: {
    alignItems: 'center',
  },
  productNutritionValue: {
    fontSize: 24,
    fontWeight: '600',
    color: '#030213',
  },
  productNutritionLabel: {
    fontSize: 12,
    color: '#717182',
    marginTop: 4,
  },
  productNutritionNote: {
    fontSize: 14,
    color: '#717182',
    textAlign: 'center',
  },
  productActions: {
    flexDirection: 'row',
    gap: 12,
  },
  productActionButton: {
    flex: 1,
  },
  productActionButtonText: {
    color: '#FFF',
  },
  // Analyzing Styles
  analyzingCard: {
    padding: 48,
    alignItems: 'center',
  },
  analyzingSpinner: {
    marginBottom: 16,
  },
  analyzingIcon: {
    marginBottom: 16,
  },
  analyzingTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: '#030213',
  },
  analyzingDescription: {
    fontSize: 14,
    color: '#717182',
    textAlign: 'center',
  },
  // History Tab Styles - Commented Out
  // historyContent: {
  //   padding: 16,
  // },
  // historyTitle: {
  //   fontSize: 20,
  //   fontWeight: '600',
  //   marginBottom: 16,
  //   color: '#030213',
  // },
  // mealsList: {
  //   gap: 12,
  // },
  // mealCard: {
  //   padding: 16,
  // },
  // mealCardContent: {
  //   flexDirection: 'row',
  //   gap: 12,
  //   alignItems: 'center',
  // },
  // mealCardImage: {
  //   width: 64,
  //   height: 64,
  //   borderRadius: 8,
  // },
  // mealCardInfo: {
  //   flex: 1,
  // },
  // mealCardFoods: {
  //   fontSize: 16,
  //   fontWeight: '500',
  //   marginBottom: 4,
  //   color: '#030213',
  // },
  // mealCardTime: {
  //   fontSize: 14,
  //   color: '#717182',
  // },
  // mealCardCalories: {
  //   alignItems: 'flex-end',
  // },
  // mealCardCaloriesValue: {
  //   fontSize: 18,
  //   fontWeight: '600',
  //   color: '#030213',
  // },
  // mealCardCaloriesLabel: {
  //   fontSize: 12,
  //   color: '#717182',
  // },
  // Profile Tab Styles
  profileContent: {
    padding: 16,
  },
  profileCard: {
    padding: 24,
    marginBottom: 16,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 24,
  },
  profileAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#ececf0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileAvatarText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#030213',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 4,
    color: '#030213',
  },
  profileEmail: {
    fontSize: 14,
    color: '#717182',
  },
  profileDetails: {
    gap: 16,
  },
  profileDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#ececf0',
  },
  profileDetailLabel: {
    fontSize: 14,
    color: '#030213',
  },
  profileDetailValue: {
    fontSize: 14,
    color: '#717182',
  },
  macroGoalsCard: {
    padding: 24,
    marginBottom: 16,
  },
  macroGoalsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#030213',
  },
  macroGoalsList: {
    gap: 12,
  },
  macroGoalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  macroGoalLabel: {
    fontSize: 14,
    color: '#030213',
  },
  macroGoalValue: {
    fontSize: 14,
    color: '#717182',
  },
  settingsCard: {
    padding: 24,
  },
  settingsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#030213',
  },
  settingsList: {
    gap: 8,
  },
  settingsButton: {
    justifyContent: 'flex-start',
    paddingHorizontal: 0,
  },
  settingsButtonText: {
    fontSize: 14,
    color: '#030213',
  },
  signOutButton: {
    marginTop: 8,
  },
  signOutButtonText: {
    color: '#d4183d',
  },
  // Floating Action Button
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 80,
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
});
