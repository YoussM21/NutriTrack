import { Clock, Trash2 } from 'lucide-react';
import { Card } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';

interface Meal {
  id: string;
  imageUrl: string;
  time: string;
  foods: string[];
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface MealCardProps {
  meal: Meal;
  onDelete?: (id: string) => void;
  onClick?: (meal: Meal) => void;
}

export function MealCard({ meal, onDelete, onClick }: MealCardProps) {
  return (
    <Card className="overflow-hidden">
      <div 
        className={`flex gap-4 p-4 ${onClick ? 'cursor-pointer hover:bg-accent/50 transition-colors' : ''}`}
        onClick={() => onClick?.(meal)}
      >
        <img 
          src={meal.imageUrl} 
          alt="Meal" 
          className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="w-3 h-3 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">{meal.time}</span>
              </div>
              <p className="truncate">{meal.foods.join(', ')}</p>
            </div>
            {onDelete && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(meal.id);
                }}
                className="p-1 hover:bg-accent rounded ml-2"
              >
                <Trash2 className="w-4 h-4 text-muted-foreground" />
              </button>
            )}
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="text-xs">
              {meal.calories} kcal
            </Badge>
            <Badge variant="outline" className="text-xs">
              P: {meal.protein}g
            </Badge>
            <Badge variant="outline" className="text-xs">
              C: {meal.carbs}g
            </Badge>
            <Badge variant="outline" className="text-xs">
              F: {meal.fat}g
            </Badge>
          </div>
        </div>
      </div>
    </Card>
  );
}
