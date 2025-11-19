import { useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '../ui/card';
import { MealCard } from './MealCard';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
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
    <div className="space-y-4">
      {/* Date Selector */}
      <Card className="p-4">
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={goToPreviousDay}
            className="h-8 w-8"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          
          <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="flex-1 justify-start gap-2">
                <CalendarIcon className="h-4 w-4" />
                <span>{formatDate(selectedDate)}</span>
                {isToday && <Badge variant="secondary" className="ml-auto">Today</Badge>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="center">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => {
                  if (date) {
                    setSelectedDate(date);
                    setIsCalendarOpen(false);
                  }
                }}
                initialFocus
                disabled={(date) => date > new Date()}
                modifiers={{
                  hasMeals: (date) => {
                    const dateStr = date.toISOString().split('T')[0];
                    return datesWithMeals.has(dateStr);
                  }
                }}
                modifiersStyles={{
                  hasMeals: {
                    fontWeight: 'bold',
                    textDecoration: 'underline',
                  }
                }}
              />
            </PopoverContent>
          </Popover>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={goToNextDay}
            disabled={isFutureDate}
            className="h-8 w-8"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        {datesWithMeals.size > 0 && (
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Dates with meals are underlined in the calendar
          </p>
        )}
      </Card>

      {/* Selected Date Summary */}
      {selectedDateMeals.length > 0 && (
        <Card className="p-4 bg-primary text-primary-foreground">
          <div className="flex items-center gap-2 mb-2">
            <CalendarIcon className="w-5 h-5" />
            <h3>{isToday ? 'Today\'s' : formatDate(selectedDate)} Summary</h3>
          </div>
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl">{selectedDateTotal.calories}</p>
              <p className="text-xs opacity-80">kcal</p>
            </div>
            <div>
              <p className="text-2xl">{selectedDateTotal.protein}g</p>
              <p className="text-xs opacity-80">Protein</p>
            </div>
            <div>
              <p className="text-2xl">{selectedDateTotal.carbs}g</p>
              <p className="text-xs opacity-80">Carbs</p>
            </div>
            <div>
              <p className="text-2xl">{selectedDateTotal.fat}g</p>
              <p className="text-xs opacity-80">Fat</p>
            </div>
          </div>
        </Card>
      )}

      {/* Meals for Selected Date */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3>Meals ({selectedDateMeals.length})</h3>
          {selectedDateMeals.length > 0 && (
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setSelectedDate(new Date())}
              className="text-xs"
            >
              Back to Today
            </Button>
          )}
        </div>
        
        {selectedDateMeals.length === 0 ? (
          <Card className="p-8 text-center">
            <CalendarIcon className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
            <p className="text-muted-foreground">
              {isFutureDate 
                ? 'No meals logged for future dates' 
                : `No meals logged for ${formatDate(selectedDate).toLowerCase()}`}
            </p>
          </Card>
        ) : (
          selectedDateMeals.map(meal => (
            <MealCard key={meal.id} meal={meal} onDelete={onDeleteMeal} onClick={onMealClick} />
          ))
        )}
      </div>
    </div>
  );
}
