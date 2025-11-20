import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../components/ui/card';
import { MealCard } from './MealCard';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Calendar } from '../components/ui/calendar';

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

interface MealHistoryProps {
  meals: Meal[];
  onDeleteMeal?: (id: string) => void;
  onMealClick?: (meal: Meal) => void;
}

export function MealHistory({ meals, onDeleteMeal, onMealClick }: MealHistoryProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  
  const today = new Date().toISOString().split('T')[0];
  
  // Format selected date to YYYY-MM-DD for comparison
  const selectedDateStr = selectedDate.toISOString().split('T')[0];
  
  // Get meals for the selected date
  const selectedDateMeals = meals.filter(m => m.date === selectedDateStr);
  
  // Get dates that have meals for calendar highlighting
  const datesWithMeals = new Set(meals.map(m => m.date));

  const getTotalNutrition = (mealList: Meal[]) => {
    return mealList.reduce(
      (acc, meal) => ({
        calories: acc.calories + meal.calories,
        protein: acc.protein + meal.protein,
        carbs: acc.carbs + meal.carbs,
        fat: acc.fat + meal.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  };

  const selectedDateTotal = getTotalNutrition(selectedDateMeals);
  
  // Format date for display
  const formatDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    if (dateStr === today) return 'Today';
    
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    if (dateStr === yesterday) return 'Yesterday';
    
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
    });
  };
  
  // Navigate to previous/next day
  const goToPreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setSelectedDate(newDate);
  };
  
  const goToNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    setSelectedDate(newDate);
  };
  
  const isToday = selectedDateStr === today;
  const isFutureDate = selectedDate > new Date();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Date Selector */}
      <Card style={styles.dateSelectorCard}>
        <View style={styles.dateSelector}>
          <TouchableOpacity
            onPress={goToPreviousDay}
            style={styles.dateNavButton}
            activeOpacity={0.7}
          >
            <Ionicons name="chevron-back" size={20} color="#030213" />
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={() => setIsCalendarOpen(true)}
            style={styles.dateButton}
            activeOpacity={0.7}
          >
            <Ionicons name="calendar" size={16} color="#030213" style={{ marginRight: 8 }} />
            <Text style={styles.dateButtonText}>{formatDate(selectedDate)}</Text>
            {isToday && (
              <Badge variant="secondary" style={{ marginLeft: 8 }}>
                <Text style={styles.todayBadgeText}>Today</Text>
              </Badge>
            )}
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={goToNextDay}
            style={[styles.dateNavButton, isFutureDate && styles.dateNavButtonDisabled]}
            disabled={isFutureDate}
            activeOpacity={0.7}
          >
            <Ionicons name="chevron-forward" size={20} color={isFutureDate ? '#717182' : '#030213'} />
          </TouchableOpacity>
        </View>
        {datesWithMeals.size > 0 && (
          <Text style={styles.calendarHint}>
            Dates with meals are highlighted
          </Text>
        )}
      </Card>

      {/* Calendar Modal */}
      <Modal
        visible={isCalendarOpen}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsCalendarOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Date</Text>
              <TouchableOpacity onPress={() => setIsCalendarOpen(false)}>
                <Ionicons name="close" size={24} color="#030213" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.calendarContainer} contentContainerStyle={styles.calendarContent}>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => {
                  if (date) {
                    setSelectedDate(date);
                    setIsCalendarOpen(false);
                  }
                }}
                disabled={(date) => date > new Date()}
                modifiers={{
                  hasMeals: (date) => {
                    const dateStr = date.toISOString().split('T')[0];
                    return datesWithMeals.has(dateStr);
                  }
                }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Selected Date Summary */}
      {selectedDateMeals.length > 0 && (
        <Card style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Ionicons name="calendar" size={20} color="#FFF" />
            <Text style={styles.summaryTitle}>
              {isToday ? 'Today\'s' : formatDate(selectedDate)} Summary
            </Text>
          </View>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{selectedDateTotal.calories}</Text>
              <Text style={styles.summaryLabel}>kcal</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{selectedDateTotal.protein}g</Text>
              <Text style={styles.summaryLabel}>Protein</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{selectedDateTotal.carbs}g</Text>
              <Text style={styles.summaryLabel}>Carbs</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{selectedDateTotal.fat}g</Text>
              <Text style={styles.summaryLabel}>Fat</Text>
            </View>
          </View>
        </Card>
      )}

      {/* Meals for Selected Date */}
      <View style={styles.mealsSection}>
        <View style={styles.mealsHeader}>
          <Text style={styles.mealsTitle}>Meals ({selectedDateMeals.length})</Text>
          {selectedDateMeals.length > 0 && !isToday && (
            <Button 
              variant="ghost" 
              size="sm"
              onPress={() => setSelectedDate(new Date())}
              style={styles.backToTodayButton}
            >
              <Text style={styles.backToTodayText}>Back to Today</Text>
            </Button>
          )}
        </View>
        
        {selectedDateMeals.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="calendar-outline" size={48} color="#717182" style={styles.emptyIcon} />
            <Text style={styles.emptyText}>
              {isFutureDate 
                ? 'No meals logged for future dates' 
                : `No meals logged for ${formatDate(selectedDate).toLowerCase()}`}
            </Text>
          </Card>
        ) : (
          <View style={styles.mealsList}>
            {selectedDateMeals.map(meal => (
              <MealCard key={meal.id} meal={meal} onDelete={onDeleteMeal} onClick={onMealClick} />
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  dateSelectorCard: {
    padding: 16,
    marginBottom: 16,
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  dateNavButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  dateNavButtonDisabled: {
    opacity: 0.5,
  },
  dateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ececf0',
  },
  dateButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#030213',
  },
  todayBadgeText: {
    fontSize: 10,
  },
  calendarHint: {
    fontSize: 12,
    color: '#717182',
    textAlign: 'center',
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#ececf0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#030213',
  },
  calendarContainer: {
    padding: 16,
  },
  calendarContent: {
    paddingBottom: 16,
  },
  summaryCard: {
    padding: 16,
    marginBottom: 16,
    backgroundColor: '#000000',
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  mealsSection: {
    gap: 12,
  },
  mealsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  mealsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#030213',
  },
  backToTodayButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  backToTodayText: {
    fontSize: 12,
    color: '#030213',
  },
  emptyCard: {
    padding: 32,
    alignItems: 'center',
  },
  emptyIcon: {
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#717182',
    textAlign: 'center',
  },
  mealsList: {
    gap: 12,
  },
});
