// Simple Food Recognition Service
// Returns mock data for now - can be extended with Supabase integration later

export interface DetectedFood {
  id: string;
  name: string;
  portion: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: number;
}

// Mock nutrition data - can be moved to Supabase foods table later
const MOCK_FOODS = [
  { name: 'Chicken Curry', calories: 300, protein: 25, carbs: 15, fat: 18, portion: '1 serving' },
  { name: 'Pizza Slice', calories: 266, protein: 11, carbs: 33, fat: 10, portion: '1 slice' },
  { name: 'Hamburger', calories: 354, protein: 17, carbs: 33, fat: 16, portion: '1 burger' },
  { name: 'Sushi', calories: 200, protein: 8, carbs: 35, fat: 5, portion: '6 pieces' },
  { name: 'Salad', calories: 100, protein: 5, carbs: 15, fat: 3, portion: '1 bowl' },
  { name: 'Spaghetti Bolognese', calories: 400, protein: 20, carbs: 55, fat: 12, portion: '1 serving' },
  { name: 'Grilled Salmon', calories: 280, protein: 35, carbs: 0, fat: 12, portion: '1 fillet' },
  { name: 'Rice Bowl', calories: 250, protein: 5, carbs: 55, fat: 0.5, portion: '1 cup' },
];

export const foodRecognitionService = {
  /**
   * Detect food in image (mock implementation)
   * @param imageUri - Local URI of the image
   * @returns Array of detected foods with nutrition data
   */
  async detectFood(imageUri: string): Promise<DetectedFood[]> {
    try {
      
      const numFoods = Math.floor(Math.random() * 2) + 2; // 2-3 foods
      const selectedFoods: DetectedFood[] = [];
      const shuffled = [...MOCK_FOODS].sort(() => 0.5 - Math.random());

      for (let i = 0; i < numFoods && i < shuffled.length; i++) {
        const food = shuffled[i];
        selectedFoods.push({
          id: `food-${Date.now()}-${i}`,
          name: food.name,
          portion: food.portion,
          calories: food.calories,
          protein: food.protein,
          carbs: food.carbs,
          fat: food.fat,
          confidence: 0.8 + Math.random() * 0.2, // Mock confidence 0.8-1.0
        });
      }

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      return selectedFoods;
      
    } catch (error: any) {
      console.error('Error detecting food:', error);
      throw new Error(error.message || 'Failed to detect food in image');
    }
  },
};
