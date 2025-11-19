import { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';

interface NutritionData {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sodium?: number;
  sugar?: number;
}

interface MealConfirmationProps {
  mealName: string;
  servings: number;
  nutrition: NutritionData;
  imageUrl?: string;
  onConfirm: (nutrition: NutritionData, mealName: string) => void;
  onCancel: () => void;
}

export function MealConfirmation({ 
  mealName: initialMealName,
  servings,
  nutrition: initialNutrition,
  imageUrl,
  onConfirm,
  onCancel 
}: MealConfirmationProps) {
  const [mealName, setMealName] = useState(initialMealName);
  const [nutrition, setNutrition] = useState(initialNutrition);
  const [editingField, setEditingField] = useState<string | null>(null);

  const handleNutritionChange = (field: keyof NutritionData, value: number) => {
    setNutrition(prev => ({ ...prev, [field]: value }));
  };

  const handleConfirm = () => {
    onConfirm(nutrition, mealName);
  };

  const renderNutrientRow = (
    label: string,
    field: keyof NutritionData,
    value: number,
    unit: string,
    step: string = '1'
  ) => (
    <View style={styles.nutrientRow}>
      <Label>{label}</Label>
      <View style={styles.nutrientValue}>
        {editingField === field ? (
          <>
            <Input
              style={styles.nutrientInput}
              keyboardType="numeric"
              value={value.toString()}
              onChangeText={(text) => handleNutritionChange(field, parseFloat(text) || 0)}
              autoFocus
            />
            <Text style={styles.unit}>{unit}</Text>
            <TouchableOpacity
              onPress={() => setEditingField(null)}
              style={styles.iconButton}
            >
              <Ionicons name="checkmark" size={16} color="#000" />
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.valueText}>
              {value}{unit === 'kcal' ? '' : unit}
            </Text>
            <Text style={styles.unitStatic}>{unit === 'kcal' ? unit : ''}</Text>
            <TouchableOpacity
              onPress={() => setEditingField(field)}
              style={styles.iconButton}
            >
              <Ionicons name="create-outline" size={16} color="#000" />
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <Card>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title}>Confirm Meal Nutrition</Text>
            <Text style={styles.subtitle}>
              Review and adjust nutritional values if needed
            </Text>
          </View>
          <TouchableOpacity onPress={onCancel} style={styles.closeButton}>
            <Ionicons name="close" size={20} color="#000" />
          </TouchableOpacity>
        </View>

        {imageUrl && (
          <Image source={{ uri: imageUrl }} style={styles.image} />
        )}

        <View style={styles.mealNameSection}>
          <Label>Meal Name</Label>
          <Input
            value={mealName}
            onChangeText={setMealName}
            placeholder="Enter meal name"
          />
        </View>

        <Text style={styles.servingsText}>Servings: {servings}</Text>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Macronutrients</Text>
        <View style={styles.nutrientsContainer}>
          {renderNutrientRow('Calories', 'calories', nutrition.calories, 'kcal')}
          {renderNutrientRow('Protein', 'protein', nutrition.protein, 'g', '0.1')}
          {renderNutrientRow('Carbohydrates', 'carbs', nutrition.carbs, 'g', '0.1')}
          {renderNutrientRow('Fat', 'fat', nutrition.fat, 'g', '0.1')}
        </View>
      </Card>

      {(nutrition.fiber !== undefined || nutrition.sodium !== undefined || nutrition.sugar !== undefined) && (
        <Card>
          <Text style={styles.sectionTitle}>Additional Nutrients</Text>
          <View style={styles.nutrientsContainer}>
            {nutrition.fiber !== undefined && renderNutrientRow('Fiber', 'fiber', nutrition.fiber, 'g', '0.1')}
            {nutrition.sodium !== undefined && renderNutrientRow('Sodium', 'sodium', nutrition.sodium, 'mg')}
            {nutrition.sugar !== undefined && renderNutrientRow('Sugar', 'sugar', nutrition.sugar, 'g', '0.1')}
          </View>
        </Card>
      )}

      <Card style={styles.summaryCard}>
        <Text style={styles.sectionTitle}>Nutrition Summary</Text>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{nutrition.calories}</Text>
            <Text style={styles.summaryLabel}>kcal</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{nutrition.protein}g</Text>
            <Text style={styles.summaryLabel}>Protein</Text>
          </View>
          <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{nutrition.carbs}g</Text>
            <Text style={styles.summaryLabel}>Carbs</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{nutrition.fat}g</Text>
            <Text style={styles.summaryLabel}>Fat</Text>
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
          <Button onPress={handleConfirm}>
            <View style={styles.buttonContent}>
              <Ionicons name="checkmark" size={16} color="#FFF" />
              <Text style={styles.buttonText}>Confirm & Add</Text>
            </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  closeButton: {
    padding: 8,
    borderRadius: 20,
  },
  image: {
    width: '100%',
    height: 192,
    borderRadius: 12,
    marginBottom: 16,
  },
  mealNameSection: {
    marginBottom: 16,
  },
  servingsText: {
    fontSize: 14,
    color: '#6B7280',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  nutrientsContainer: {
    gap: 16,
  },
  nutrientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nutrientValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nutrientInput: {
    width: 96,
    textAlign: 'right',
  },
  unit: {
    fontSize: 14,
    color: '#6B7280',
    width: 48,
  },
  valueText: {
    fontSize: 20,
    minWidth: 64,
    textAlign: 'right',
  },
  unitStatic: {
    fontSize: 14,
    color: '#6B7280',
    width: 48,
  },
  iconButton: {
    padding: 8,
  },
  summaryCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.02)',
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  summaryItem: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  flex1: {
    flex: 1,
  },
});