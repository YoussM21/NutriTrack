import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../components/ui/card';
import { Progress } from '../components/ui/progress'; 
interface DailyStats {
  consumed: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  goals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  expenditure: number;
}

interface NutritionDashboardProps {
  dailyStats: DailyStats;
  weeklyData: Array<{
    day: string;
    calories: number;
    expenditure: number;
  }>;
}

export function NutritionDashboard({ dailyStats, weeklyData }: NutritionDashboardProps) {
  const { consumed, goals, expenditure } = dailyStats;
  const netCalories = consumed.calories - expenditure;

  const macroData = [
    { name: 'Protein', value: consumed.protein, color: '#3b82f6' },
    { name: 'Carbs', value: consumed.carbs, color: '#10b981' },
    { name: 'Fat', value: consumed.fat, color: '#f59e0b' },
  ];

  const totalMacros = macroData.reduce((sum, item) => sum + item.value, 0);

  const calorieProgress = Math.min((consumed.calories / goals.calories) * 100, 100);
  const proteinProgress = Math.min((consumed.protein / goals.protein) * 100, 100);
  const carbsProgress = Math.min((consumed.carbs / goals.carbs) * 100, 100);
  const fatProgress = Math.min((consumed.fat / goals.fat) * 100, 100);

  // Get max values for bar chart scaling
  const maxCalories = Math.max(...weeklyData.map(d => Math.max(d.calories, d.expenditure)));
  const maxExpenditure = Math.max(...weeklyData.map(d => d.expenditure));

  return (
    <View style={styles.wrapper}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Energy Balance Card */}
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="pulse-outline" size={20} color="#030213" />
          <Text style={styles.cardTitle}>Energy Balance</Text>
        </View>
        <View style={styles.grid}>
          <View style={styles.gridItem}>
            <Text style={styles.gridLabel}>Intake</Text>
            <View style={styles.gridValue}>
              <Text style={styles.gridNumber}>{consumed.calories}</Text>
              <Text style={styles.gridUnit}>kcal</Text>
            </View>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.gridLabel}>Burned</Text>
            <View style={styles.gridValue}>
              <Text style={styles.gridNumber}>{expenditure}</Text>
              <Text style={styles.gridUnit}>kcal</Text>
            </View>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.gridLabel}>Net</Text>
            <View style={styles.gridValue}>
              <Text style={[styles.gridNumber, netCalories > 0 ? styles.positiveNet : styles.negativeNet]}>
                {netCalories > 0 ? '+' : ''}{netCalories}
              </Text>
              <Text style={styles.gridUnit}>kcal</Text>
            </View>
          </View>
        </View>
      </Card>

      {/* Daily Goals Card */}
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="flag-outline" size={20} color="#030213" />
          <Text style={styles.cardTitle}>Daily Goals</Text>
        </View>
        <View style={styles.goalsList}>
          <View style={styles.goalItem}>
            <View style={styles.goalHeader}>
              <Text style={styles.goalLabel}>Calories</Text>
              <Text style={styles.goalValue}>
                {consumed.calories} / {goals.calories} kcal
              </Text>
            </View>
            <Progress value={calorieProgress} style={styles.progress} />
          </View>
          <View style={styles.goalItem}>
            <View style={styles.goalHeader}>
              <Text style={styles.goalLabel}>Protein</Text>
              <Text style={styles.goalValue}>
                {consumed.protein} / {goals.protein}g
              </Text>
            </View>
            <Progress value={proteinProgress} style={styles.progress} />
          </View>
          <View style={styles.goalItem}>
            <View style={styles.goalHeader}>
              <Text style={styles.goalLabel}>Carbs</Text>
              <Text style={styles.goalValue}>
                {consumed.carbs} / {goals.carbs}g
              </Text>
            </View>
            <Progress value={carbsProgress} style={styles.progress} />
          </View>
          <View style={styles.goalItem}>
            <View style={styles.goalHeader}>
              <Text style={styles.goalLabel}>Fat</Text>
              <Text style={styles.goalValue}>
                {consumed.fat} / {goals.fat}g
              </Text>
            </View>
            <Progress value={fatProgress} style={styles.progress} />
          </View>
        </View>
      </Card>

      {/* Macro Distribution */}
      <Card style={styles.card}>
        <Text style={styles.cardTitleStandalone}>Macro Distribution</Text>
        <View style={styles.macroContainer}>
          <View style={styles.macroBars}>
            {macroData.map((macro, index) => {
              const percentage = totalMacros > 0 ? (macro.value / totalMacros) * 100 : 0;
              return (
                <View key={index} style={styles.macroBarItem}>
                  <View style={styles.macroBarRow}>
                    <View style={[styles.macroBar, { width: `${percentage}%`, backgroundColor: macro.color }]} />
                  </View>
                  <View style={styles.macroLegend}>
                    <View style={[styles.macroDot, { backgroundColor: macro.color }]} />
                    <Text style={styles.macroText}>
                      {macro.name}: {percentage.toFixed(0)}%
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </Card>

      {/* Weekly Trend */}
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="trending-up-outline" size={20} color="#030213" />
          <Text style={styles.cardTitle}>Weekly Trend</Text>
        </View>
        <View style={styles.chartContainer}>
          {weeklyData.map((day, index) => {
            const caloriesHeight = maxCalories > 0 ? (day.calories / maxCalories) * 100 : 0;
            const expenditureHeight = maxCalories > 0 ? (day.expenditure / maxCalories) * 100 : 0;
            
            return (
              <View key={index} style={styles.chartBarGroup}>
                <View style={styles.chartBars}>
                  <View style={[styles.chartBar, styles.chartBarCalories, { height: `${caloriesHeight}%`, minHeight: 4 }]} />
                  <View style={[styles.chartBar, styles.chartBarExpenditure, { height: `${expenditureHeight}%`, minHeight: 4 }]} />
                </View>
                <Text style={styles.chartLabel}>{day.day}</Text>
              </View>
            );
          })}
        </View>
        <View style={styles.chartLegend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#3b82f6' }]} />
            <Text style={styles.legendText}>Intake</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#10b981' }]} />
            <Text style={styles.legendText}>Burned</Text>
          </View>
        </View>
      </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#ffffff',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    width: '100%',
    maxWidth: 1200,
  },
  content: {
    padding: 16,
  },
  card: {
    padding: 24,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#030213',
    marginLeft: 8,
  },
  cardTitleStandalone: {
    fontSize: 18,
    fontWeight: '500',
    color: '#030213',
    marginBottom: 16,
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  gridItem: {
    flex: 1,
    alignItems: 'center',
  },
  gridLabel: {
    fontSize: 14,
    color: '#717182',
    marginBottom: 4,
  },
  gridValue: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  gridNumber: {
    fontSize: 24,
    fontWeight: '500',
    color: '#030213',
  },
  gridUnit: {
    fontSize: 14,
    color: '#717182',
    marginLeft: 4,
  },
  positiveNet: {
    color: '#10b981',
  },
  negativeNet: {
    color: '#ef4444',
  },
  goalsList: {
    marginTop: 8,
  },
  goalItem: {
    marginBottom: 16,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  goalLabel: {
    fontSize: 14,
    color: '#030213',
    fontWeight: '500',
  },
  goalValue: {
    fontSize: 14,
    color: '#717182',
  },
  progress: {
    height: 8,
  },
  macroContainer: {
    marginTop: 8,
  },
  macroBars: {
    gap: 12,
  },
  macroBarItem: {
    marginBottom: 12,
  },
  macroBarRow: {
    height: 24,
    backgroundColor: '#ececf0',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 8,
  },
  macroBar: {
    height: '100%',
    borderRadius: 12,
  },
  macroLegend: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  macroDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  macroText: {
    fontSize: 14,
    color: '#030213',
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 200,
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  chartBarGroup: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  chartBars: {
    flexDirection: 'row',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'flex-end',
    gap: 4,
  },
  chartBar: {
    flex: 1,
    borderRadius: 4,
    minWidth: 20,
  },
  chartBarCalories: {
    backgroundColor: '#3b82f6',
  },
  chartBarExpenditure: {
    backgroundColor: '#10b981',
  },
  chartLabel: {
    fontSize: 12,
    color: '#717182',
    marginTop: 8,
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginTop: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 14,
    color: '#717182',
  },
});
