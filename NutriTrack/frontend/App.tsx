import { useState, useEffect } from 'react';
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
  Dimensions,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Login } from './auth/Login';
import { Signup } from './auth/Signup';
import { authService } from './services/authService';
import { nutritionService, DailyStats, WeeklyData } from './services/nutritionService';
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
  const [userId, setUserId] = useState<string | null>(null);

  // App state
  const [activeTab, setActiveTab] = useState('log');
  const [isCapturing, setIsCapturing] = useState(false);
  const [isScanningBarcode, setIsScanningBarcode] = useState(false);
  const [isLookingUpBarcode, setIsLookingUpBarcode] = useState(false);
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
  const [meals, setMeals] = useState<Meal[]>([]);
  const [dailyStats, setDailyStats] = useState<DailyStats | null>(null);
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Filter today's meals
  const today = new Date().toISOString().split('T')[0];
  const todayMeals = meals.filter(meal => meal.date === today);
  
  // Mock meals for initial development (kept for reference, not used when connected)
  const mockMeals: Meal[] = [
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
  ];

  // Food detection (mock implementation)
  // TODO: Replace with Supabase-based food recognition or manual entry
  const detectFoodInImage = async (imageUrl: string): Promise<DetectedFood[]> => {
    try {
      const { foodRecognitionService } = await import('./services/foodRecognitionService');
      const foods = await foodRecognitionService.detectFood(imageUrl);
      return foods;
    } catch (error: any) {
      console.error('Error detecting food:', error);
      Alert.alert(
        'Detection Error',
        'Could not detect food in the image. Please try again.',
        [{ text: 'OK' }]
      );
      return [];
    }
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

  const lookupBarcode = async (barcode: string): Promise<Product | null> => {
    try {
      // First check mock database for testing
      if (mockBarcodeDatabase[barcode]) {
        return mockBarcodeDatabase[barcode];
      }

      // Fetch from Open Food Facts API
      const response = await fetch(
        `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      // Check if product was found
      if (data.status === 1 && data.product) {
        const product = data.product;
        const nutriments = product.nutriments || {};

        // Extract serving size information
        // Open Food Facts provides both per-100g and per-serving values
        // Priority: Use per-serving values when available, otherwise calculate from per-100g
        const servingSize = product.serving_size || product.serving_quantity || '100g';
        const servingSizeGrams = parseFloat(servingSize.toString().replace(/[^\d.]/g, '')) || 100;
        const multiplier = servingSizeGrams / 100;

        // Helper function to get nutrient value - prioritize per-serving, fallback to per-100g calculation
        const getNutrient = (key100g: string, key: string, defaultValue: number = 0): number => {
          // First, try to get per-serving value (without _100g suffix)
          // Open Food Facts provides both: proteins_100g (per 100g) and proteins (per serving)
          if (nutriments[key] !== undefined && nutriments[key] !== null) {
            return Math.round(nutriments[key] * 10) / 10;
          }
          
          // If no per-serving value, use per-100g value and convert to serving
          if (nutriments[key100g] !== undefined && nutriments[key100g] !== null) {
            return Math.round((nutriments[key100g] * multiplier) * 10) / 10;
          }
          
          return defaultValue;
        };

        // Get product name (try multiple languages)
        const productName = product.product_name || 
                           product.product_name_en || 
                           product.product_name_fr || 
                           product.abbreviated_product_name ||
                           'Unknown Product';

        // Get brand
        const brand = product.brands || 
                     product.brand || 
                     product.brands_tags?.[0]?.replace(/_/g, ' ') ||
                     'Unknown Brand';

        // Get image URL (try multiple image types)
        const imageUrl = product.image_url || 
                        product.image_front_url || 
                        product.image_front_small_url ||
                        product.image_small_url ||
                        '';

        // Calculate servings per container if available
        const quantity = product.quantity || '';
        const quantityGrams = parseFloat(quantity.replace(/[^\d.]/g, '')) || 0;
        const servingsPerContainer = quantityGrams > 0 && servingSizeGrams > 0 
          ? Math.round(quantityGrams / servingSizeGrams) 
          : 1;

        // Get calories - prioritize per-serving values
        // Try per-serving kcal first
        let calories = 0;
        if (nutriments['energy-kcal'] !== undefined && nutriments['energy-kcal'] !== null) {
          calories = Math.round(nutriments['energy-kcal']);
        } else if (nutriments['energy-kcal_100g'] !== undefined && nutriments['energy-kcal_100g'] !== null) {
          calories = Math.round(nutriments['energy-kcal_100g'] * multiplier);
        } else {
          // Try kJ and convert to kcal (1 kcal = 4.184 kJ)
          if (nutriments['energy-kj'] !== undefined && nutriments['energy-kj'] !== null) {
            calories = Math.round(nutriments['energy-kj'] / 4.184);
          } else if (nutriments['energy-kj_100g'] !== undefined && nutriments['energy-kj_100g'] !== null) {
            calories = Math.round((nutriments['energy-kj_100g'] / 4.184) * multiplier);
          }
        }

        // Get sodium - prioritize per-serving values
        // Open Food Facts: sodium is in mg, salt is in g
        let sodium = 0;
        // Try per-serving sodium first (in mg)
        if (nutriments['sodium'] !== undefined && nutriments['sodium'] !== null) {
          sodium = Math.round(nutriments['sodium']);
        } else if (nutriments['sodium_100g'] !== undefined && nutriments['sodium_100g'] !== null) {
          // Per 100g in mg, convert to serving
          sodium = Math.round(nutriments['sodium_100g'] * multiplier);
        } else {
          // Try salt conversion (salt = sodium * 2.54)
          if (nutriments['salt'] !== undefined && nutriments['salt'] !== null) {
            // Per-serving salt in g, convert to sodium in mg
            sodium = Math.round((nutriments['salt'] / 2.54) * 1000);
          } else if (nutriments['salt_100g'] !== undefined && nutriments['salt_100g'] !== null) {
            // Per 100g salt in g, convert to sodium in mg for serving
            sodium = Math.round((nutriments['salt_100g'] / 2.54) * 1000 * multiplier);
          }
        }

        return {
          barcode: barcode,
          name: productName,
          brand: brand,
          servingSize: servingSize.toString(),
          servingsPerContainer: servingsPerContainer,
          calories: Math.round(calories),
          protein: getNutrient('proteins_100g', 'proteins', 0),
          carbs: getNutrient('carbohydrates_100g', 'carbohydrates', 0),
          fat: getNutrient('fat_100g', 'fat', 0),
          fiber: getNutrient('fiber_100g', 'fiber', 0),
          sodium: sodium,
          imageUrl: imageUrl,
        };
      } else {
        // Product not found in database
        return null;
      }
    } catch (error) {
      console.error('Error fetching product from Open Food Facts:', error);
      throw error;
    }
  };

  // Check for existing session on app start
  useEffect(() => {
    checkSession();
    
    // Listen for auth state changes
    const { data: { subscription } } = authService.onAuthStateChange((user) => {
      if (user) {
        loadUserProfile(user.id);
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const checkSession = async () => {
    try {
      const session = await authService.getSession();
      if (session?.user) {
        await loadUserProfile(session.user.id);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Error checking session:', error);
    }
  };

  const loadUserProfile = async (userId: string) => {
    try {
      const profile = await authService.getProfile(userId);
      if (profile) {
        setUser({
          name: profile.full_name,
          email: profile.email,
          plan: profile.subscription_plan,
        });
        setUserId(userId);
        setIsAuthenticated(true);
        // Load user data from Supabase
        await loadUserData(userId);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  // Load all user data from Supabase
  const loadUserData = async (userId: string) => {
    try {
      setLoading(true);
      
      // Load today's meals
      const todayMeals = await nutritionService.getTodayMeals(userId);
      
      // Convert Supabase meals to app Meal format
      const appMeals: Meal[] = todayMeals.map(meal => {
        // Estimate micronutrients if not available (fallback values)
        // These are rough estimates based on typical food composition
        const calories = meal.calories || 0;
        const protein = meal.protein || 0;
        const carbs = meal.carbs || 0;
        const fat = meal.fat || 0;
        const fiber = meal.fiber || 0;
        const sodium = meal.sodium || 0;

        return {
          id: meal.id || '',
          imageUrl: meal.image_url || 'https://via.placeholder.com/400',
          time: new Date(meal.consumed_at || new Date()).toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
          foods: [meal.food_name],
          calories,
          protein,
          carbs,
          fat,
          date: new Date(meal.consumed_at || new Date()).toISOString().split('T')[0],
          detailedNutrition: {
            calories,
            protein,
            carbs,
            fat,
            fiber: fiber || Math.round(carbs * 0.15 * 10) / 10,
            sodium: sodium || Math.round(calories * 0.5),
            // Estimated micronutrients (conservative, realistic estimates based on typical food composition)
            // These are rough approximations - actual values vary significantly by food type
            // For a typical 500-calorie meal, these would roughly be: 50-100mg calcium, 2-4mg iron, 200-350mg potassium, etc.
            calcium: Math.max(10, Math.round(protein * 3 + carbs * 0.3)), // mg, typical 10-100mg per serving (dairy/fish higher)
            iron: Math.max(0.5, Math.round(protein * 0.4 + calories * 0.01)), // mg, typical 0.5-4mg per serving (daily value 18mg)
            potassium: Math.max(50, Math.round(protein * 6 + carbs * 1.2)), // mg, typical 50-350mg per serving (daily value 4700mg)
            vitaminD: Math.max(0, Math.round(fat * 0.15)), // mcg, very low in most foods, 0-3mcg typical (daily value 20mcg)
            vitaminA: Math.max(0, Math.round(carbs * 0.4)), // mcg, 0-80mcg typical for non-veggie meals (daily value 900mcg)
            vitaminC: Math.max(0, Math.round(carbs * 0.2)), // mg, 0-25mg typical for non-fruit meals (daily value 90mg)
          },
        };
      });
      
      setMeals(appMeals);
      
      // Load daily stats
      const stats = await nutritionService.getDailyStats(userId);
      setDailyStats(stats);
      
      // Load weekly data
      const weekly = await nutritionService.getWeeklyData(userId);
      setWeeklyData(weekly);
      
    } catch (error) {
      console.error('Error loading user data:', error);
      Alert.alert('Error', 'Failed to load your data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Auth handlers
  const handleLogin = async (email: string, password: string, name: string, plan: 'free' | 'pro' | 'premium') => {
    // User is already logged in via authService in Login component
    const currentUser = await authService.getCurrentUser();
    if (currentUser) {
      setUser({
        name,
        email,
        plan,
      });
      setUserId(currentUser.id);
      setIsAuthenticated(true);
      // Load user data from Supabase
      await loadUserData(currentUser.id);
    }
  };

  const handleSignup = async (email: string, password: string, name: string, plan: 'free' | 'pro' | 'premium') => {
    // User is already signed up via authService in Signup component
    const currentUser = await authService.getCurrentUser();
    if (currentUser) {
      setUser({
        name,
        email,
        plan,
      });
      setUserId(currentUser.id);
      setIsAuthenticated(true);
      // Load user data from Supabase (should be empty for new user)
      await loadUserData(currentUser.id);
    }
  };

  const handleSignOut = () => {
    console.log('handleSignOut called');
    
    const performSignOut = async () => {
      console.log('Sign out confirmed');
      try {
        // Sign out from Supabase
        console.log('Calling authService.signOut()');
        await authService.signOut();
        console.log('Sign out successful');
        
        // Clear all state
        setIsAuthenticated(false);
        setUser(null);
        setUserId(null);
        setMeals([]);
        setDailyStats(null);
        setWeeklyData([]);
        setActiveTab('log');
        setAuthView('login'); // Reset to login screen
        setIsCapturing(false);
        setIsScanningBarcode(false);
        setAnalyzingImage(null);
        setDetectedFoods([]);
        setScannedProduct(null);
        setConfirmingMeal(null);
        setSelectedMeal(null);
        console.log('State cleared, should show login screen');
      } catch (error: any) {
        Alert.alert('Error', 'Failed to sign out. Please try again.');
      }
    };

      Alert.alert(
        'Sign Out',
        'Are you sure you want to sign out?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => console.log('Sign out cancelled'),
          },
          {
            text: 'Sign Out',
            style: 'destructive',
            onPress: performSignOut,
          },
        ],
        { cancelable: true }
      );
  };

  const handleImageCaptured = async (imageUrl: string) => {
    setAnalyzingImage(imageUrl);
    setIsCapturing(false);
    setLoading(true);
    
    try {
      // Use real AI food detection
      const foods = await detectFoodInImage(imageUrl);
      
      if (foods.length === 0) {
        Alert.alert(
          'No Food Detected',
          'Could not detect food in the image. Please try again with a clearer photo.',
          [{ text: 'OK', onPress: () => {
            setAnalyzingImage(null);
            setIsCapturing(true);
          }}]
        );
        return;
      }
      
      setDetectedFoods(foods);
    } catch (error: any) {
      console.error('Food detection error:', error);
      Alert.alert(
        'Detection Failed',
        error.message || 'Failed to detect food in image. Please try again.',
        [{ text: 'OK', onPress: () => {
          setAnalyzingImage(null);
          setIsCapturing(true);
        }}]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMeal = (foods: DetectedFood[]) => {
    // Instead of directly saving, show confirmation screen for editing
    const totalNutrition = foods.reduce(
      (acc, food) => ({
        calories: acc.calories + food.calories,
        protein: acc.protein + food.protein,
        carbs: acc.carbs + food.carbs,
        fat: acc.fat + food.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );

    // Create meal name from detected foods
    const mealName = foods.map(f => f.name).join(', ');

    // Calculate estimated fiber and sodium (user can edit these)
    const estimatedFiber = Math.round(totalNutrition.carbs * 0.15 * 10) / 10;
    const estimatedSodium = Math.round(totalNutrition.calories * 0.5);

    // Set confirming meal with total nutrition for editing
    setConfirmingMeal({
      name: mealName,
      servings: 1, // Default to 1 serving, user can edit if needed
      nutrition: {
        calories: totalNutrition.calories,
        protein: Math.round(totalNutrition.protein * 10) / 10,
        carbs: Math.round(totalNutrition.carbs * 10) / 10,
        fat: Math.round(totalNutrition.fat * 10) / 10,
        fiber: estimatedFiber,
        sodium: estimatedSodium,
      },
      imageUrl: analyzingImage || undefined,
    });

    // Clear detecting states - confirmation screen will handle the rest
    setAnalyzingImage(null);
    setDetectedFoods([]);
  };

  const handleDeleteMeal = async (id: string) => {
    if (!userId) return;

    try {
      await nutritionService.deleteMeal(id);
      // Refresh user data after deletion
      await loadUserData(userId);
      Alert.alert('Success', 'Meal deleted successfully!');
    } catch (error: any) {
      console.error('Error deleting meal:', error);
      Alert.alert('Error', error.message || 'Failed to delete meal. Please try again.');
    }
  };

  const handleBarcodeScanned = async (barcode: string) => {
    setIsScanningBarcode(false);
    setIsLookingUpBarcode(true);
    
    try {
      // Look up product using Open Food Facts API
      const product = await lookupBarcode(barcode);
      
      if (product) {
        setScannedProduct(product);
      } else {
        Alert.alert(
          'Product Not Found',
          `The product with barcode ${barcode} was not found in the Open Food Facts database. You can still add it manually.`,
          [
            {
              text: 'OK',
              style: 'default',
            },
          ]
        );
      }
    } catch (error) {
      console.error('Error looking up barcode:', error);
      Alert.alert(
        'Error',
        'Failed to look up product. Please check your internet connection and try again.',
        [
          {
            text: 'OK',
            style: 'default',
          },
        ]
      );
    } finally {
      setIsLookingUpBarcode(false);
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

  const handleMealConfirm = async (nutrition: DetailedNutrition, mealName: string) => {
    if (!userId) {
      Alert.alert('Error', 'You must be logged in to save meals');
      return;
    }

    try {
      // Save meal to Supabase
      const savedMeal = await nutritionService.addMeal(userId, {
        food_name: mealName,
        calories: nutrition.calories,
        protein: nutrition.protein,
        carbs: nutrition.carbs,
        fat: nutrition.fat,
        fiber: nutrition.fiber || Math.round(nutrition.carbs * 0.15),
        sodium: nutrition.sodium || Math.round(nutrition.calories * 0.5),
        meal_type: 'lunch', // You can add meal type selection later
        image_url: confirmingMeal?.imageUrl || undefined,
      });

      // Refresh user data after saving
      await loadUserData(userId);

      setConfirmingMeal(null);
      setActiveTab('history');
      
      Alert.alert('Success', 'Meal saved successfully!');
    } catch (error: any) {
      console.error('Error saving meal:', error);
      Alert.alert('Error', error.message || 'Failed to save meal. Please try again.');
    }
  };

  const handleCancel = () => {
    setIsCapturing(false);
    setIsScanningBarcode(false);
    setIsLookingUpBarcode(false);
    setAnalyzingImage(null);
    setDetectedFoods([]);
    setScannedProduct(null);
    setConfirmingMeal(null);
  };

  // Use state variables from Supabase, with fallback values if not loaded yet
  const currentDailyStats = dailyStats || {
    consumed: { calories: 0, protein: 0, carbs: 0, fat: 0 },
    goals: { calories: 2000, protein: 150, carbs: 250, fat: 65 },
    expenditure: 450,
  };

  const currentWeeklyData = weeklyData.length > 0 ? weeklyData : [
    { day: 'Mon', calories: 0, expenditure: 450 },
    { day: 'Tue', calories: 0, expenditure: 450 },
    { day: 'Wed', calories: 0, expenditure: 450 },
    { day: 'Thu', calories: 0, expenditure: 450 },
    { day: 'Fri', calories: 0, expenditure: 450 },
    { day: 'Sat', calories: 0, expenditure: 450 },
    { day: 'Sun', calories: 0, expenditure: 450 },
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
            ) : isLookingUpBarcode ? (
              <Card style={styles.logCard}>
                <ActivityIndicator size="large" color="#3b82f6" style={styles.loadingIndicator} />
                <Text style={styles.logTitle}>Looking up product...</Text>
                <Text style={styles.logDescription}>
                  Searching Open Food Facts database
                </Text>
                <Button variant="outline" onPress={handleCancel} style={{ marginTop: 16 }}>
                  <Text>Cancel</Text>
                </Button>
              </Card>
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
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#030213" />
                <Text style={styles.loadingText}>Loading your stats...</Text>
              </View>
            ) : (
              <NutritionDashboard 
                dailyStats={currentDailyStats}
                weeklyData={currentWeeklyData}
              />
            )}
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
                    <Text style={styles.profileDetailValue}>
                      {dailyStats?.goals.calories.toLocaleString() || '2,000'} kcal
                    </Text>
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
                    <Text style={styles.macroGoalValue}>
                      {dailyStats?.goals.protein || 150}g per day
                    </Text>
                  </View>
                  <View style={styles.macroGoalRow}>
                    <Text style={styles.macroGoalLabel}>Carbohydrates</Text>
                    <Text style={styles.macroGoalValue}>
                      {dailyStats?.goals.carbs || 250}g per day
                    </Text>
                  </View>
                  <View style={styles.macroGoalRow}>
                    <Text style={styles.macroGoalLabel}>Fat</Text>
                    <Text style={styles.macroGoalValue}>
                      {dailyStats?.goals.fat || 65}g per day
                    </Text>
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
                  <TouchableOpacity
                    style={[styles.settingsButton, styles.signOutButton]}
                    onPress={() => {
                      console.log('Sign out button pressed');
                      handleSignOut();
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.settingsButtonText, styles.signOutButtonText]}>Sign Out</Text>
                  </TouchableOpacity>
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
  loadingIndicator: {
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: '#717182',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyIcon: {
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: '#030213',
  },
  emptyDescription: {
    fontSize: 14,
    color: '#717182',
    textAlign: 'center',
  },
  // Floating Action Button
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 80,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#000000',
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
