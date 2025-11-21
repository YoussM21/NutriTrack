import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  Modal,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { Separator } from '../components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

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

interface MealDetail {
  id: string;
  imageUrl: string;
  time: string;
  foods: string[];
  date: string;
  nutrition: DetailedNutrition;
}

interface DetailedNutritionReportProps {
  meal: MealDetail;
  onClose: () => void;
}

export function DetailedNutritionReport({ meal, onClose }: DetailedNutritionReportProps) {
  const { nutrition } = meal;

  // Calculate daily value percentages (based on 2000 calorie diet)
  const dailyValues = {
    calories: (nutrition.calories / 2000) * 100,
    fat: ((nutrition.fat / 78) * 100),
    saturatedFat: ((nutrition.saturatedFat || 0) / 20) * 100,
    cholesterol: ((nutrition.cholesterol || 0) / 300) * 100,
    sodium: ((nutrition.sodium || 0) / 2300) * 100,
    carbs: ((nutrition.carbs / 275) * 100),
    fiber: ((nutrition.fiber || 0) / 28) * 100,
    protein: ((nutrition.protein / 50) * 100),
    vitaminD: ((nutrition.vitaminD || 0) / 20) * 100, // 20 mcg daily value
    calcium: ((nutrition.calcium || 0) / 1000) * 100, // 1000 mg daily value
    iron: ((nutrition.iron || 0) / 18) * 100, // 18 mg daily value
    potassium: ((nutrition.potassium || 0) / 4700) * 100,
    vitaminA: ((nutrition.vitaminA || 0) / 900) * 100, // 900 mcg RAE daily value
    vitaminC: ((nutrition.vitaminC || 0) / 90) * 100, // 90 mg daily value
  };

  // Macro distribution for pie chart
  const macroData = [
    { name: 'Protein', value: nutrition.protein * 4, grams: nutrition.protein, color: '#3b82f6' },
    { name: 'Carbs', value: nutrition.carbs * 4, grams: nutrition.carbs, color: '#10b981' },
    { name: 'Fat', value: nutrition.fat * 9, grams: nutrition.fat, color: '#f59e0b' },
  ];

  const totalCalories = macroData.reduce((sum, item) => sum + item.value, 0);
  const macroPercentages = macroData.map(item => ({
    ...item,
    percentage: ((item.value / totalCalories) * 100).toFixed(1)
  }));

  // Micronutrients data for bar chart (using percentages for consistency)
  const microData = [
    { name: 'Vit D', value: dailyValues.vitaminD },
    { name: 'Calcium', value: dailyValues.calcium },
    { name: 'Iron', value: dailyValues.iron },
    { name: 'Potassium', value: dailyValues.potassium },
    { name: 'Vit A', value: dailyValues.vitaminA },
    { name: 'Vit C', value: dailyValues.vitaminC },
  ].filter(item => item.value > 0);

  // Simple macro visualization component
  const MacroChart = ({ data }: { data: typeof macroPercentages }) => {
    return (
      <View style={styles.macroChartContainer}>
        <View style={styles.macroChartBars}>
          {data.map((item, index) => {
            const percentage = parseFloat(item.percentage);
            return (
              <View key={index} style={[styles.macroChartItem, index === data.length - 1 && { marginBottom: 0 }]}>
                <View style={styles.macroChartBarContainer}>
                  <View
                    style={[
                      styles.macroChartBar,
                      {
                        width: `${percentage}%`,
                        backgroundColor: item.color,
                      },
                    ]}
                  />
                </View>
                <View style={styles.macroChartInfo}>
                  <View style={styles.macroChartLabelRow}>
                    <View style={[styles.macroChartDot, { backgroundColor: item.color, marginRight: 8 }]} />
                    <Text style={styles.macroChartLabel}>{item.name}</Text>
                  </View>
                  <Text style={styles.macroChartValue}>
                    {item.grams}g ({item.percentage}%)
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  // Simple bar chart component
  const BarChart = ({ data }: { data: typeof microData }) => {
    const maxValue = Math.max(...data.map(d => d.value), 100);
    const chartHeight = 200;

    return (
      <View style={styles.barChartContainer}>
        <View style={[styles.barChart, { height: chartHeight }]}>
          {data.map((item, index) => {
            const barHeight = (item.value / maxValue) * chartHeight;
            return (
              <View key={index} style={styles.barChartGroup}>
                <View style={styles.barChartBarsContainer}>
                  <View
                    style={[
                      styles.barChartBar,
                      {
                        height: Math.max(barHeight, 4),
                        backgroundColor: '#030213',
                      },
                    ]}
                  />
                </View>
                <Text style={styles.barChartLabel} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.barChartValue}>{item.value.toFixed(0)}%</Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <Modal
      visible={true}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <ScrollView
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.modalContent}>
            <Card style={styles.card}>
              {/* Header */}
              <View style={styles.headerContainer}>
                <Image
                  source={{ uri: meal.imageUrl }}
                  style={styles.headerImage}
                  resizeMode="cover"
                />
                <TouchableOpacity
                  onPress={onClose}
                  style={styles.closeButton}
                  activeOpacity={0.7}
                >
                  <Ionicons name="close" size={20} color="#030213" />
                </TouchableOpacity>
                <View style={styles.headerGradient}>
                  <Text style={styles.headerTitle}>{meal.foods.join(', ')}</Text>
                  <Text style={styles.headerSubtitle}>
                    {meal.time} • {new Date(meal.date).toLocaleDateString()}
                  </Text>
                </View>
              </View>

              <View style={styles.content}>
                <Tabs defaultValue="facts">
                  <TabsList style={styles.tabsList}>
                    <TabsTrigger value="facts" style={styles.tabTrigger}>
                      Nutrition Facts
                    </TabsTrigger>
                    <TabsTrigger value="macros" style={styles.tabTrigger}>
                      Macros
                    </TabsTrigger>
                    <TabsTrigger value="micros" style={styles.tabTrigger}>
                      Micronutrients
                    </TabsTrigger>
                  </TabsList>

                  {/* Nutrition Facts Tab */}
                  <TabsContent value="facts" style={styles.tabContent}>
                    <Card style={styles.nutritionFactsCard}>
                      <View style={styles.nutritionFactsContent}>
                        <Text style={styles.nutritionFactsTitle}>Nutrition Facts</Text>
                        <Text style={styles.servingSize}>1 serving</Text>

                        <Separator style={styles.separator} />

                        <View style={styles.caloriesRow}>
                          <Text style={styles.caloriesLabel}>Calories</Text>
                          <Text style={styles.caloriesValue}>{nutrition.calories}</Text>
                        </View>

                        <Separator style={styles.separatorThick} />

                        <Text style={styles.dailyValueHeader}>% Daily Value*</Text>

                        <View style={styles.nutritionList}>
                          <View style={styles.nutritionRow}>
                            <Text style={styles.nutritionLabel}>
                              <Text style={[styles.nutritionLabel, styles.bold]}>Total Fat</Text> {nutrition.fat}g
                            </Text>
                            <Text style={[styles.nutritionLabel, styles.bold]}>{dailyValues.fat.toFixed(0)}%</Text>
                          </View>
                          {nutrition.saturatedFat !== undefined && (
                            <View style={styles.nutritionRowIndented}>
                              <Text style={styles.nutritionLabelSmall}>
                                Saturated Fat {nutrition.saturatedFat}g
                              </Text>
                              <Text style={[styles.nutritionLabelSmall, styles.bold]}>{dailyValues.saturatedFat.toFixed(0)}%</Text>
                            </View>
                          )}
                          {nutrition.transFat !== undefined && (
                            <View style={styles.nutritionRowIndented}>
                              <Text style={styles.nutritionLabelSmall}>
                                <Text style={[styles.nutritionLabelSmall, styles.italic]}>Trans Fat</Text> {nutrition.transFat}g
                              </Text>
                            </View>
                          )}

                          {nutrition.cholesterol !== undefined && (
                            <View style={styles.nutritionRow}>
                              <Text style={styles.nutritionLabel}>
                                <Text style={[styles.nutritionLabel, styles.bold]}>Cholesterol</Text> {nutrition.cholesterol}mg
                              </Text>
                              <Text style={[styles.nutritionLabel, styles.bold]}>{dailyValues.cholesterol.toFixed(0)}%</Text>
                            </View>
                          )}

                          {nutrition.sodium !== undefined && (
                            <View style={styles.nutritionRow}>
                              <Text style={styles.nutritionLabel}>
                                <Text style={[styles.nutritionLabel, styles.bold]}>Sodium</Text> {nutrition.sodium}mg
                              </Text>
                              <Text style={[styles.nutritionLabel, styles.bold]}>{dailyValues.sodium.toFixed(0)}%</Text>
                            </View>
                          )}

                          <View style={styles.nutritionRow}>
                            <Text style={styles.nutritionLabel}>
                              <Text style={[styles.nutritionLabel, styles.bold]}>Total Carbohydrate</Text> {nutrition.carbs}g
                            </Text>
                            <Text style={[styles.nutritionLabel, styles.bold]}>{dailyValues.carbs.toFixed(0)}%</Text>
                          </View>

                          {nutrition.fiber !== undefined && (
                            <View style={styles.nutritionRowIndented}>
                              <Text style={styles.nutritionLabelSmall}>
                                Dietary Fiber {nutrition.fiber}g
                              </Text>
                              <Text style={[styles.nutritionLabelSmall, styles.bold]}>{dailyValues.fiber.toFixed(0)}%</Text>
                            </View>
                          )}

                          {nutrition.sugar !== undefined && (
                            <View style={styles.nutritionRowIndented}>
                              <Text style={styles.nutritionLabelSmall}>
                                Total Sugars {nutrition.sugar}g
                              </Text>
                            </View>
                          )}

                          <View style={styles.nutritionRow}>
                            <Text style={styles.nutritionLabel}>
                              <Text style={[styles.nutritionLabel, styles.bold]}>Protein</Text> {nutrition.protein}g
                            </Text>
                            <Text style={[styles.nutritionLabel, styles.bold]}>{dailyValues.protein.toFixed(0)}%</Text>
                          </View>
                        </View>

                        <Separator style={styles.separatorThick} />

                        {microData.length > 0 && (
                          <View style={styles.microList}>
                            {nutrition.vitaminD !== undefined && (
                              <View style={styles.microRow}>
                                <Text style={styles.microLabel}>
                                  Vitamin D {nutrition.vitaminD}mcg
                                </Text>
                                <Text style={styles.microValue}>{dailyValues.vitaminD.toFixed(0)}%</Text>
                              </View>
                            )}
                            {nutrition.calcium !== undefined && (
                              <View style={[styles.microRow, styles.microRowWithBorder]}>
                                <Text style={styles.microLabel}>
                                  Calcium {nutrition.calcium}mg
                                </Text>
                                <Text style={styles.microValue}>{dailyValues.calcium.toFixed(0)}%</Text>
                              </View>
                            )}
                            {nutrition.iron !== undefined && (
                              <View style={[styles.microRow, styles.microRowWithBorder]}>
                                <Text style={styles.microLabel}>
                                  Iron {nutrition.iron}mg
                                </Text>
                                <Text style={styles.microValue}>{dailyValues.iron.toFixed(0)}%</Text>
                              </View>
                            )}
                            {nutrition.potassium !== undefined && (
                              <View style={[styles.microRow, styles.microRowWithBorder]}>
                                <Text style={styles.microLabel}>
                                  Potassium {nutrition.potassium}mg
                                </Text>
                                <Text style={styles.microValue}>{dailyValues.potassium.toFixed(0)}%</Text>
                              </View>
                            )}
                          </View>
                        )}

                        <Separator style={styles.separator} />

                        <Text style={styles.disclaimer}>
                          * The % Daily Value (DV) tells you how much a nutrient in a serving of food contributes to a daily diet. 2,000 calories a day is used for general nutrition advice.
                        </Text>
                      </View>
                    </Card>

                    <Card style={styles.infoCard}>
                      <View style={styles.infoContent}>
                        <Ionicons name="information-circle" size={20} color="#030213" style={{ marginRight: 8, marginTop: 2 }} />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.infoText}>
                            This nutritional information is estimated based on AI detection and may not be 100% accurate. 
                            Actual values may vary based on specific brands and preparation methods.
                          </Text>
                        </View>
                      </View>
                    </Card>
                  </TabsContent>

                  {/* Macros Tab */}
                  <TabsContent value="macros" style={styles.tabContent}>
                    <Card style={styles.macroCard}>
                      <Text style={styles.sectionTitle}>Macronutrient Distribution</Text>
                      <View style={styles.chartContainer}>
                        <MacroChart data={macroPercentages} />
                      </View>
                    </Card>

                    <View style={styles.macroGrid}>
                      {macroPercentages.map((macro) => (
                        <Card key={macro.name} style={StyleSheet.flatten([styles.macroItemCard, { borderTopWidth: 4, borderTopColor: macro.color }])}>
                          <Text style={styles.macroItemLabel}>{macro.name}</Text>
                          <Text style={styles.macroItemValue}>{macro.grams}g</Text>
                          <Text style={styles.macroItemPercentage}>{macro.percentage}%</Text>
                          <Text style={styles.macroItemCalories}>{macro.value} kcal</Text>
                        </Card>
                      ))}
                    </View>

                    <Card style={styles.progressCard}>
                      <Text style={styles.progressTitle}>Daily Value Progress</Text>
                      <View style={styles.progressList}>
                        <View style={styles.progressItem}>
                          <View style={styles.progressHeader}>
                            <Text style={styles.progressHeaderText}>Protein</Text>
                            <Text style={styles.progressValue}>
                              {nutrition.protein}g / 50g
                            </Text>
                          </View>
                          <Progress value={dailyValues.protein} style={styles.progressBar} />
                          <Text style={styles.progressLabel}>
                            {dailyValues.protein.toFixed(0)}% of daily value
                          </Text>
                        </View>
                        <View style={styles.progressItem}>
                          <View style={styles.progressHeader}>
                            <Text style={styles.progressHeaderText}>Carbohydrates</Text>
                            <Text style={styles.progressValue}>
                              {nutrition.carbs}g / 275g
                            </Text>
                          </View>
                          <Progress value={dailyValues.carbs} style={styles.progressBar} />
                          <Text style={styles.progressLabel}>
                            {dailyValues.carbs.toFixed(0)}% of daily value
                          </Text>
                        </View>
                        <View style={styles.progressItem}>
                          <View style={styles.progressHeader}>
                            <Text style={styles.progressHeaderText}>Total Fat</Text>
                            <Text style={styles.progressValue}>
                              {nutrition.fat}g / 78g
                            </Text>
                          </View>
                          <Progress value={dailyValues.fat} style={styles.progressBar} />
                          <Text style={styles.progressLabel}>
                            {dailyValues.fat.toFixed(0)}% of daily value
                          </Text>
                        </View>
                      </View>
                    </Card>
                  </TabsContent>

                  {/* Micronutrients Tab */}
                  <TabsContent value="micros" style={styles.tabContent}>
                    {microData.length > 0 ? (
                      <>
                        <Card style={styles.microCard}>
                          <Text style={styles.sectionTitle}>Vitamin & Mineral Content</Text>
                          <View style={styles.chartContainer}>
                            <BarChart data={microData} />
                          </View>
                        </Card>

                        <View style={styles.microGrid}>
                          {nutrition.vitaminD !== undefined && (
                            <Card style={styles.microItemCard}>
                              <Text style={styles.microItemLabel}>Vitamin D</Text>
                              <Text style={styles.microItemValue}>{nutrition.vitaminD}mcg</Text>
                              <Badge variant="outline" style={styles.microBadge}>
                                {dailyValues.vitaminD.toFixed(0)}% DV
                              </Badge>
                            </Card>
                          )}
                          {nutrition.calcium !== undefined && (
                            <Card style={styles.microItemCard}>
                              <Text style={styles.microItemLabel}>Calcium</Text>
                              <Text style={styles.microItemValue}>{nutrition.calcium}mg</Text>
                              <Badge variant="outline" style={styles.microBadge}>
                                {dailyValues.calcium.toFixed(0)}% DV
                              </Badge>
                            </Card>
                          )}
                          {nutrition.iron !== undefined && (
                            <Card style={styles.microItemCard}>
                              <Text style={styles.microItemLabel}>Iron</Text>
                              <Text style={styles.microItemValue}>{nutrition.iron}mg</Text>
                              <Badge variant="outline" style={styles.microBadge}>
                                {dailyValues.iron.toFixed(0)}% DV
                              </Badge>
                            </Card>
                          )}
                          {nutrition.potassium !== undefined && (
                            <Card style={styles.microItemCard}>
                              <Text style={styles.microItemLabel}>Potassium</Text>
                              <Text style={styles.microItemValue}>{nutrition.potassium}mg</Text>
                              <Badge variant="outline" style={styles.microBadge}>
                                {dailyValues.potassium.toFixed(0)}% DV
                              </Badge>
                            </Card>
                          )}
                          {nutrition.vitaminA !== undefined && (
                            <Card style={styles.microItemCard}>
                              <Text style={styles.microItemLabel}>Vitamin A</Text>
                              <Text style={styles.microItemValue}>{nutrition.vitaminA}mcg</Text>
                              <Badge variant="outline" style={styles.microBadge}>
                                {dailyValues.vitaminA.toFixed(0)}% DV
                              </Badge>
                            </Card>
                          )}
                          {nutrition.vitaminC !== undefined && (
                            <Card style={styles.microItemCard}>
                              <Text style={styles.microItemLabel}>Vitamin C</Text>
                              <Text style={styles.microItemValue}>{nutrition.vitaminC}mg</Text>
                              <Badge variant="outline" style={styles.microBadge}>
                                {dailyValues.vitaminC.toFixed(0)}% DV
                              </Badge>
                            </Card>
                          )}
                        </View>
                      </>
                    ) : (
                      <Card style={styles.emptyCard}>
                        <Ionicons name="information-circle-outline" size={48} color="#717182" />
                        <Text style={styles.emptyTitle}>No Micronutrient Data</Text>
                        <Text style={styles.emptyText}>
                          Detailed vitamin and mineral information is not available for this meal.
                        </Text>
                      </Card>
                    )}
                  </TabsContent>
                </Tabs>
              </View>
            </Card>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 32,
    paddingHorizontal: 16,
    minHeight: '100%',
  },
  modalContent: {
    maxWidth: 672, // max-w-2xl equivalent (42rem = 672px)
    width: '100%',
    alignSelf: 'center',
  },
  card: {
    overflow: 'hidden',
  },
  headerContainer: {
    position: 'relative',
    height: 192,
  },
  headerImage: {
    width: '100%',
    height: 192, // h-48 equivalent
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  headerGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 16,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
  },
  content: {
    padding: 24,
  },
  tabsList: {
    marginBottom: 16,
  },
  tabTrigger: {
    flex: 1,
  },
  tabContent: {
    marginTop: 16,
    gap: 16,
  },
  nutritionFactsCard: {
    borderWidth: 2,
    borderColor: '#030213',
    padding: 24,
  },
  nutritionFactsContent: {
    gap: 8,
  },
  nutritionFactsTitle: {
    fontSize: 24,
    fontWeight: '700',
    borderBottomWidth: 8,
    borderBottomColor: '#030213',
    paddingBottom: 8,
    marginBottom: 8,
  },
  servingSize: {
    fontSize: 14,
    color: '#717182',
    marginBottom: 8,
  },
  separator: {
    height: 1,
    backgroundColor: '#030213',
    marginVertical: 8,
  },
  separatorThick: {
    height: 5,
    backgroundColor: '#030213',
    marginVertical: 8,
  },
  caloriesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginVertical: 8,
  },
  caloriesLabel: {
    fontSize: 30,
    fontWeight: '600',
  },
  caloriesValue: {
    fontSize: 36,
    fontWeight: '600',
  },
  dailyValueHeader: {
    fontSize: 14,
    textAlign: 'right',
    marginBottom: 8,
    color: '#717182',
  },
  nutritionList: {
    gap: 4,
  },
  nutritionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#030213',
  },
  nutritionRowIndented: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingLeft: 16,
    paddingTop: 4,
  },
  nutritionLabel: {
    fontSize: 14,
  },
  nutritionLabelSmall: {
    fontSize: 12,
  },
  bold: {
    fontWeight: '700',
  },
  italic: {
    fontStyle: 'italic',
  },
  microList: {
    gap: 4,
  },
  microRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 4,
  },
  microRowWithBorder: {
    borderTopWidth: 1,
    borderTopColor: '#030213',
    paddingTop: 8,
  },
  microLabel: {
    fontSize: 12,
  },
  microValue: {
    fontSize: 12,
  },
  disclaimer: {
    fontSize: 10,
    color: '#717182',
    marginTop: 8,
  },
  infoCard: {
    backgroundColor: 'rgba(3, 2, 19, 0.05)',
    padding: 16,
  },
  infoContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#030213',
    lineHeight: 20,
  },
  macroCard: {
    padding: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#030213',
  },
  chartContainer: {
    height: 256, // h-64 equivalent
    justifyContent: 'center',
  },
  macroChartContainer: {
    width: '100%',
  },
  macroChartBars: {
    // gap handled by marginBottom on items
  },
  macroChartItem: {
    marginBottom: 16,
  },
  macroChartBarContainer: {
    height: 32,
    backgroundColor: '#ececf0',
    borderRadius: 16,
    overflow: 'hidden',
  },
  macroChartBar: {
    height: '100%',
    borderRadius: 16,
  },
  macroChartInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  macroChartLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  macroChartDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  macroChartLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#030213',
  },
  macroChartValue: {
    fontSize: 14,
    color: '#717182',
  },
  macroGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  macroItemCard: {
    flex: 1,
    padding: 16,
  },
  macroItemLabel: {
    fontSize: 14,
    color: '#717182',
    marginBottom: 4,
  },
  macroItemValue: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 4,
    color: '#030213',
  },
  macroItemPercentage: {
    fontSize: 14,
    color: '#717182',
    marginBottom: 4,
  },
  macroItemCalories: {
    fontSize: 12,
    color: '#717182',
    marginTop: 4,
  },
  progressCard: {
    padding: 16,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#030213',
  },
  progressList: {
    gap: 16,
  },
  progressItem: {
    // Individual spacing handled by gap
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressHeaderText: {
    fontSize: 14,
    color: '#030213',
  },
  progressValue: {
    fontSize: 14,
    color: '#717182',
  },
  progressBar: {
    height: 8,
  },
  progressLabel: {
    fontSize: 12,
    color: '#717182',
    marginTop: 4,
  },
  microCard: {
    padding: 24,
    marginBottom: 16,
  },
  barChartContainer: {
    width: '100%',
  },
  barChart: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 256, // h-64 equivalent
    paddingHorizontal: 4,
  },
  barChartGroup: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginHorizontal: 2,
    minWidth: 0, // Allow flex shrinking
  },
  barChartBarsContainer: {
    width: '100%',
    height: 200,
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 8,
  },
  barChartBar: {
    width: '70%',
    maxWidth: 40,
    borderRadius: 4,
    minHeight: 4,
  },
  barChartLabel: {
    fontSize: 11,
    color: '#717182',
    textAlign: 'center',
    marginTop: 4,
    width: '100%',
  },
  barChartValue: {
    fontSize: 10,
    color: '#717182',
    marginTop: 2,
    textAlign: 'center',
    width: '100%',
  },
  microGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  microItemCard: {
    flex: 1,
    minWidth: '45%',
    padding: 16,
  },
  microItemLabel: {
    fontSize: 14,
    color: '#717182',
    marginBottom: 8,
  },
  microItemValue: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
    color: '#030213',
  },
  microBadge: {
    marginTop: 8,
  },
  emptyCard: {
    padding: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
    color: '#030213',
  },
  emptyText: {
    fontSize: 14,
    color: '#717182',
    textAlign: 'center',
  },
});

