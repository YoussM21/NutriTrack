import { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';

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

interface ProductDetailsProps {
  product: Product;
  onAddToMeal: (product: Product, servings: number) => void;
  onCancel: () => void;
}

export function ProductDetails({ product, onAddToMeal, onCancel }: ProductDetailsProps) {
  const [servings, setServings] = useState(1);
  const [editingServings, setEditingServings] = useState(false);

  const totalNutrition = {
    calories: Math.round(product.calories * servings),
    protein: Math.round(product.protein * servings * 10) / 10,
    carbs: Math.round(product.carbs * servings * 10) / 10,
    fat: Math.round(product.fat * servings * 10) / 10,
    fiber: Math.round(product.fiber * servings * 10) / 10,
    sodium: Math.round(product.sodium * servings),
  };

  const adjustServings = (delta: number) => {
    setServings(Math.max(0.1, servings + delta));
  };

  return (
    <ScrollView style={styles.container}>
      <Card>
        <View style={styles.productHeader}>
          {product.imageUrl ? (
            <Image 
              source={{ uri: product.imageUrl }} 
              style={styles.productImage}
            />
          ) : (
            <View style={styles.productImagePlaceholder}>
              <Ionicons name="cube-outline" size={48} color="#9CA3AF" />
            </View>
          )}
          
          <View style={styles.productInfo}>
            <Badge variant="outline">
              {product.brand}
            </Badge>
            <Text style={styles.productName}>{product.name}</Text>
            <Text style={styles.barcode}>Barcode: {product.barcode}</Text>
          </View>
        </View>
      </Card>

      <Card>
        <View style={styles.servingSizeRow}>
          <View>
            <Text style={styles.label}>Serving Size</Text>
            <Text style={styles.value}>{product.servingSize}</Text>
          </View>
          <View style={styles.textRight}>
            <Text style={styles.label}>Container</Text>
            <Text style={styles.value}>{product.servingsPerContainer} servings</Text>
          </View>
        </View>

        <View style={styles.servingsControl}>
          <Text style={styles.servingsLabel}>Number of servings:</Text>
          <View style={styles.servingsInput}>
            {editingServings ? (
              <>
                <Input
                  style={styles.input}
                  keyboardType="numeric"
                  value={servings.toString()}
                  onChangeText={(text) => setServings(Math.max(0.1, parseFloat(text) || 0.1))}
                  autoFocus
                />
                <TouchableOpacity
                  onPress={() => setEditingServings(false)}
                  style={styles.iconButton}
                >
                  <Ionicons name="checkmark" size={16} color="#000" />
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onPress={() => adjustServings(-0.5)}
                >
                  -
                </Button>
                <Text style={styles.servingsValue}>{servings}</Text>
                <Button
                  size="sm"
                  variant="outline"
                  onPress={() => adjustServings(0.5)}
                >
                  +
                </Button>
                <TouchableOpacity
                  onPress={() => setEditingServings(true)}
                  style={styles.iconButton}
                >
                  <Ionicons name="create-outline" size={16} color="#000" />
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Nutrition Facts</Text>
        <View style={styles.nutritionList}>
          <View style={[styles.nutritionRow, styles.caloriesRow]}>
            <Text style={styles.nutritionLabel}>Calories</Text>
            <Text style={styles.caloriesValue}>{totalNutrition.calories}</Text>
          </View>
          
          <View style={styles.nutrientsList}>
            <View style={styles.nutritionRow}>
              <Text style={styles.nutritionLabel}>Total Fat</Text>
              <Text style={styles.nutritionValue}>{totalNutrition.fat}g</Text>
            </View>
            <View style={styles.nutritionRow}>
              <Text style={styles.nutritionLabel}>Total Carbohydrate</Text>
              <Text style={styles.nutritionValue}>{totalNutrition.carbs}g</Text>
            </View>
            <View style={[styles.nutritionRow, styles.indented]}>
              <Text style={styles.nutritionLabel}>Dietary Fiber</Text>
              <Text style={styles.nutritionValue}>{totalNutrition.fiber}g</Text>
            </View>
            <View style={styles.nutritionRow}>
              <Text style={styles.nutritionLabel}>Protein</Text>
              <Text style={styles.nutritionValue}>{totalNutrition.protein}g</Text>
            </View>
            <View style={styles.nutritionRow}>
              <Text style={styles.nutritionLabel}>Sodium</Text>
              <Text style={styles.nutritionValue}>{totalNutrition.sodium}mg</Text>
            </View>
          </View>
        </View>
      </Card>

      <Card style={styles.summaryCard}>
        <Text style={styles.sectionTitle}>
          Total for {servings} serving{servings !== 1 ? 's' : ''}
        </Text>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{totalNutrition.calories}</Text>
            <Text style={styles.summaryLabel}>kcal</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{totalNutrition.protein}g</Text>
            <Text style={styles.summaryLabel}>Protein</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{totalNutrition.carbs}g</Text>
            <Text style={styles.summaryLabel}>Carbs</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{totalNutrition.fat}g</Text>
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
          <Button onPress={() => onAddToMeal(product, servings)}>
            Add to Meal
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
  productHeader: {
    flexDirection: 'row',
    gap: 16,
  },
  productImage: {
    width: 96,
    height: 96,
    borderRadius: 12,
  },
  productImagePlaceholder: {
    width: 96,
    height: 96,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productInfo: {
    flex: 1,
    gap: 8,
  },
  productName: {
    fontSize: 18,
    fontWeight: '700',
  },
  barcode: {
    fontSize: 14,
    color: '#6B7280',
  },
  servingSizeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  textRight: {
    alignItems: 'flex-end',
  },
  label: {
    fontSize: 14,
    color: '#6B7280',
  },
  value: {
    fontSize: 16,
    fontWeight: '600',
  },
  servingsControl: {
    gap: 12,
  },
  servingsLabel: {
    fontSize: 14,
  },
  servingsInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  servingsValue: {
    fontSize: 16,
    minWidth: 48,
    textAlign: 'center',
  },
  input: {
    width: 80,
    textAlign: 'center',
  },
  iconButton: {
    padding: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  nutritionList: {
    gap: 12,
  },
  nutritionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  caloriesRow: {
    paddingBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#000',
  },
  nutritionLabel: {
    fontSize: 14,
  },
  caloriesValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  nutrientsList: {
    gap: 8,
  },
  nutritionValue: {
    fontSize: 14,
  },
  indented: {
    paddingLeft: 16,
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
  flex1: {
    flex: 1,
  },
});