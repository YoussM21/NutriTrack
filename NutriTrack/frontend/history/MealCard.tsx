import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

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

interface MealCardProps {
  meal: Meal;
  onDelete?: (id: string) => void;
  onClick?: (meal: Meal) => void;
}

export function MealCard({ meal, onDelete, onClick }: MealCardProps) {
  return (
    <Card style={styles.card}>
      <TouchableOpacity
        onPress={() => onClick?.(meal)}
        activeOpacity={onClick ? 0.7 : 1}
        style={styles.container}
      >
        <Image 
          source={{ uri: meal.imageUrl }} 
          style={styles.image}
        />
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.info}>
              <View style={styles.timeRow}>
                <Ionicons name="time-outline" size={12} color="#717182" />
                <Text style={styles.time}>{meal.time}</Text>
              </View>
              <Text style={styles.foods} numberOfLines={1}>
                {meal.foods.join(', ')}
              </Text>
            </View>
            {onDelete && (
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  onDelete(meal.id);
                }}
                style={styles.deleteButton}
                activeOpacity={0.7}
              >
                <Ionicons name="trash-outline" size={16} color="#717182" />
              </TouchableOpacity>
            )}
          </View>
          
          <View style={styles.badges}>
            <Badge variant="secondary" style={styles.badge}>
              <Text style={styles.badgeText}>{meal.calories} kcal</Text>
            </Badge>
            <Badge variant="outline" style={styles.badge}>
              <Text style={styles.badgeText}>P: {meal.protein}g</Text>
            </Badge>
            <Badge variant="outline" style={styles.badge}>
              <Text style={styles.badgeText}>C: {meal.carbs}g</Text>
            </Badge>
            <Badge variant="outline" style={styles.badge}>
              <Text style={styles.badgeText}>F: {meal.fat}g</Text>
            </Badge>
          </View>
        </View>
      </TouchableOpacity>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
  container: {
    flexDirection: 'row',
    gap: 16,
    padding: 16,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  info: {
    flex: 1,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  time: {
    fontSize: 12,
    color: '#717182',
  },
  foods: {
    fontSize: 14,
    fontWeight: '500',
    color: '#030213',
  },
  deleteButton: {
    padding: 4,
    marginLeft: 8,
    borderRadius: 4,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 12,
  },
});
