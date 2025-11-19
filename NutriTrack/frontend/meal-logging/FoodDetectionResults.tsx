import { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';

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

interface FoodDetectionResultsProps {
  imageUrl: string;
  detectedFoods: DetectedFood[];
  onSave: (foods: DetectedFood[]) => void;
  onCancel: () => void;
}

export function FoodDetectionResults({ 
  imageUrl, 
  detectedFoods: initialFoods, 
  onSave, 
  onCancel 
}: FoodDetectionResultsProps) {
  const [foods, setFoods] = useState(initialFoods);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleEdit = (id: string) => {
    setEditingId(editingId === id ? null : id);
  };

  const handleUpdate = (id: string, field: keyof DetectedFood, value: any) => {
    setFoods(foods.map(food => 
      food.id === id ? { ...food, [field]: value } : food
    ));
  };

  const handleRemove = (id: string) => {
    setFoods(foods.filter(food => food.id !== id));
  };

  const totalNutrition = foods.reduce(
    (acc, food) => ({
      calories: acc.calories + food.calories,
      protein: acc.protein + food.protein,
      carbs: acc.carbs + food.carbs,
      fat: acc.fat + food.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.imageCard}>
        <Image source={{ uri: imageUrl }} style={styles.image} />
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Detected Foods</Text>
        <View style={styles.foodsList}>
          {foods.map((food) => (
            <View key={food.id} style={styles.foodItem}>
              <View style={styles.foodHeader}>
                <View style={styles.foodInfo}>
                  {editingId === food.id ? (
                    <Input
                      value={food.name}
                      onChangeText={(text) => handleUpdate(food.id, 'name', text)}
                      style={styles.nameInput}
                    />
                  ) : (
                    <View style={styles.foodNameRow}>
                      <Text style={styles.foodName}>{food.name}</Text>
                      <Badge variant="outline">
                        {food.portion}
                      </Badge>
                    </View>
                  )}
                </View>
                <View style={styles.foodActions}>
                  <TouchableOpacity
                    onPress={() => handleEdit(food.id)}
                    style={styles.iconButton}
                  >
                    {editingId === food.id ? (
                      <Ionicons name="checkmark" size={16} color="#000" />
                    ) : (
                      <Ionicons name="create-outline" size={16} color="#000" />
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleRemove(food.id)}
                    style={styles.iconButton}
                  >
                    <Ionicons name="trash-outline" size={16} color="#000" />
                  </TouchableOpacity>
                </View>
              </View>
              
              {editingId === food.id ? (
                <View style={styles.editGrid}>
                  <View style={styles.editItem}>
                    <Text style={styles.editLabel}>Portion</Text>
                    <Input
                      value={food.portion}
                      onChangeText={(text) => handleUpdate(food.id, 'portion', text)}
                    />
                  </View>
                  <View style={styles.editItem}>
                    <Text style={styles.editLabel}>Calories</Text>
                    <Input
                      keyboardType="numeric"
                      value={food.calories.toString()}
                      onChangeText={(text) => handleUpdate(food.id, 'calories', parseInt(text) || 0)}
                    />
                  </View>
                </View>
              ) : (
                <View style={styles.nutritionRow}>
                  <Text style={styles.nutritionText}>{food.calories} kcal</Text>
                  <Text style={styles.nutritionText}>P: {food.protein}g</Text>
                  <Text style={styles.nutritionText}>C: {food.carbs}g</Text>
                  <Text style={styles.nutritionText}>F: {food.fat}g</Text>
                </View>
              )}
            </View>
          ))}
        </View>
      </Card>

      <Card style={styles.totalCard}>
        <Text style={styles.sectionTitle}>Total Nutrition</Text>
        <View style={styles.totalGrid}>
          <View style={styles.totalItem}>
            <Text style={styles.totalLabel}>Calories</Text>
            <Text style={styles.totalValue}>{totalNutrition.calories}</Text>
          </View>
          <View style={styles.totalItem}>
            <Text style={styles.totalLabel}>Protein</Text>
            <Text style={styles.totalValue}>{totalNutrition.protein}g</Text>
          </View>
          <View style={styles.totalItem}>
            <Text style={styles.totalLabel}>Carbs</Text>
            <Text style={styles.totalValue}>{totalNutrition.carbs}g</Text>
          </View>
          <View style={styles.totalItem}>
            <Text style={styles.totalLabel}>Fat</Text>
            <Text style={styles.totalValue}>{totalNutrition.fat}g</Text>
          </View>
        </View>
      </Card>

      <View style={styles.actions}>
        <View style={styles.flex1}>
          <Button variant="outline" onPress={onCancel}>
            Cancel
          </Button>
        </View>
        <View style={styles.flex1}>
          <Button onPress={() => onSave(foods)}>
            Save Meal
          </Button>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  imageCard: {
    padding: 0,
    marginBottom: 16,
  },
  image: {
    width: '100%',
    height: 192,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  foodsList: {
    gap: 12,
  },
  foodItem: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
  },
  foodHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  foodInfo: {
    flex: 1,
  },
  foodNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  foodName: {
    fontSize: 16,
    fontWeight: '600',
  },
  nameInput: {
    marginBottom: 8,
  },
  foodActions: {
    flexDirection: 'row',
    gap: 4,
  },
  iconButton: {
    padding: 4,
  },
  nutritionRow: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
  },
  nutritionText: {
    fontSize: 14,
    color: '#6B7280',
  },
  editGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  editItem: {
    flex: 1,
  },
  editLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  totalCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.02)',
    marginBottom: 16,
  },
  totalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  totalItem: {
    flex: 1,
    minWidth: '45%',
  },
  totalLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  totalValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  flex1: {
    flex: 1,
  },
});