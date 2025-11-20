import { supabase } from '../lib/supabase';

export interface Meal {
  id?: string;
  user_id?: string;
  food_id?: string;
  food_name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  image_url?: string;
  consumed_at?: string;
  created_at?: string;
}

export interface Goals {
  id?: string;
  user_id?: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  updated_at?: string;
}

export interface DailyStats {
  consumed: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  goals: Goals;
  expenditure: number;
}

export interface WeeklyData {
  day: string;
  calories: number;
  expenditure: number;
}

export const nutritionService = {
  // Get today's meals for a user
  async getTodayMeals(userId: string, date?: Date): Promise<Meal[]> {
    const targetDate = date || new Date();
    targetDate.setHours(0, 0, 0, 0);
    
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const { data, error } = await supabase
      .from('meals')
      .select('*')
      .eq('user_id', userId)
      .gte('consumed_at', targetDate.toISOString())
      .lt('consumed_at', nextDay.toISOString())
      .order('consumed_at', { ascending: false });

    if (error) {
      console.error('Error fetching meals:', error);
      throw error;
    }

    return (data || []) as Meal[];
  },

  // Add a meal
  async addMeal(userId: string, meal: Omit<Meal, 'id' | 'user_id' | 'created_at'>): Promise<Meal> {
    const { data, error } = await supabase
      .from('meals')
      .insert({
        user_id: userId,
        ...meal,
        consumed_at: meal.consumed_at || new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding meal:', error);
      throw error;
    }

    return data as Meal;
  },

  // Delete a meal
  async deleteMeal(mealId: string): Promise<void> {
    const { error } = await supabase
      .from('meals')
      .delete()
      .eq('id', mealId);

    if (error) {
      console.error('Error deleting meal:', error);
      throw error;
    }
  },

  // Update a meal
  async updateMeal(mealId: string, updates: Partial<Meal>): Promise<Meal> {
    const { data, error } = await supabase
      .from('meals')
      .update(updates)
      .eq('id', mealId)
      .select()
      .single();

    if (error) {
      console.error('Error updating meal:', error);
      throw error;
    }

    return data as Meal;
  },

  // Get user goals
  async getGoals(userId: string): Promise<Goals> {
    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      // If goals don't exist, create default ones
      if (error.code === 'PGRST116') {
        return await this.createDefaultGoals(userId);
      }
      console.error('Error fetching goals:', error);
      throw error;
    }

    return data as Goals;
  },

  // Create default goals
  async createDefaultGoals(userId: string): Promise<Goals> {
    const defaultGoals = {
      user_id: userId,
      calories: 2000,
      protein: 150,
      carbs: 250,
      fat: 65,
    };

    const { data, error } = await supabase
      .from('goals')
      .insert(defaultGoals)
      .select()
      .single();

    if (error) {
      console.error('Error creating default goals:', error);
      throw error;
    }

    return data as Goals;
  },

  // Update user goals
  async updateGoals(userId: string, goals: Partial<Omit<Goals, 'id' | 'user_id' | 'updated_at'>>): Promise<Goals> {
    const { data, error } = await supabase
      .from('goals')
      .update({
        ...goals,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      console.error('Error updating goals:', error);
      throw error;
    }

    return data as Goals;
  },

  // Get daily stats (calculates from meals)
  async getDailyStats(userId: string, date?: Date): Promise<DailyStats> {
    const targetDate = date || new Date();
    targetDate.setHours(0, 0, 0, 0);
    
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    // Get meals for the day
    const { data: meals, error: mealsError } = await supabase
      .from('meals')
      .select('calories, protein, carbs, fat')
      .eq('user_id', userId)
      .gte('consumed_at', targetDate.toISOString())
      .lt('consumed_at', nextDay.toISOString());

    if (mealsError) {
      console.error('Error fetching meals for stats:', mealsError);
      throw mealsError;
    }

    // Calculate consumed values
    const consumed = (meals || []).reduce(
      (acc, meal) => ({
        calories: acc.calories + (meal.calories || 0),
        protein: acc.protein + (meal.protein || 0),
        carbs: acc.carbs + (meal.carbs || 0),
        fat: acc.fat + (meal.fat || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );

    // Get goals
    const goals = await this.getGoals(userId);

    // Calculate expenditure (placeholder - you can add actual calculation later)
    const expenditure = 450; // Default expenditure

    return {
      consumed,
      goals: {
        calories: goals.calories || 2000,
        protein: goals.protein || 150,
        carbs: goals.carbs || 250,
        fat: goals.fat || 65,
      },
      expenditure,
    };
  },

  // Get weekly data for charts
  async getWeeklyData(userId: string): Promise<WeeklyData[]> {
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const { data: meals, error } = await supabase
      .from('meals')
      .select('calories, consumed_at')
      .eq('user_id', userId)
      .gte('consumed_at', weekAgo.toISOString())
      .order('consumed_at', { ascending: true });

    if (error) {
      console.error('Error fetching weekly data:', error);
      throw error;
    }

    // Group by day
    const dailyTotals: Record<string, number> = {};
    (meals || []).forEach(meal => {
      const date = new Date(meal.consumed_at);
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
      dailyTotals[dayName] = (dailyTotals[dayName] || 0) + (meal.calories || 0);
    });

    // Format for chart (last 7 days)
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map(day => ({
      day,
      calories: dailyTotals[day] || 0,
      expenditure: 450, // Placeholder
    }));
  },
};

