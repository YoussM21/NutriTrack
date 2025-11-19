import * as React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { cn } from "./utils";

interface CalendarProps {
  mode?: "single" | "range";
  selected?: Date;
  onSelect?: (date: Date | undefined) => void;
  disabled?: (date: Date) => boolean;
  modifiers?: {
    hasMeals?: (date: Date) => boolean;
  };
  modifiersStyles?: {
    hasMeals?: ViewStyle;
  };
  initialFocus?: boolean;
  style?: ViewStyle;
  className?: string;
}

export function Calendar({
  mode = "single",
  selected,
  onSelect,
  disabled,
  modifiers,
  modifiersStyles,
  style,
}: CalendarProps) {
  const [currentMonth, setCurrentMonth] = React.useState(
    selected ? new Date(selected.getFullYear(), selected.getMonth(), 1) : new Date()
  );

  const today = new Date();
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  // Get first day of month and number of days
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  // Generate calendar days
  const days: (Date | null)[] = [];
  
  // Add empty cells for days before the first day of the month
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(null);
  }
  
  // Add all days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    days.push(new Date(year, month, day));
  }

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const isSelected = (date: Date) => {
    if (!selected || !date) return false;
    return (
      date.getDate() === selected.getDate() &&
      date.getMonth() === selected.getMonth() &&
      date.getFullYear() === selected.getFullYear()
    );
  };

  const isToday = (date: Date) => {
    if (!date) return false;
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const isDisabled = (date: Date) => {
    if (!date) return false;
    if (disabled) return disabled(date);
    return date > today;
  };

  const hasMeals = (date: Date) => {
    if (!date || !modifiers?.hasMeals) return false;
    return modifiers.hasMeals(date);
  };

  const handleDateSelect = (date: Date | null) => {
    if (!date || isDisabled(date)) return;
    onSelect?.(date);
  };

  const monthName = currentMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <View style={[styles.container, style]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={goToPreviousMonth} style={styles.navButton} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={16} color="#030213" />
        </TouchableOpacity>
        <Text style={styles.monthLabel}>{monthName}</Text>
        <TouchableOpacity onPress={goToNextMonth} style={styles.navButton} activeOpacity={0.7}>
          <Ionicons name="chevron-forward" size={16} color="#030213" />
        </TouchableOpacity>
      </View>

      {/* Week day headers */}
      <View style={styles.weekRow}>
        {weekDays.map((day) => (
          <View key={day} style={styles.weekDayCell}>
            <Text style={styles.weekDayText}>{day}</Text>
          </View>
        ))}
      </View>

      {/* Calendar grid */}
      <View style={styles.calendarGrid}>
        {days.map((date, index) => {
          if (!date) {
            return <View key={`empty-${index}`} style={styles.dayCell} />;
          }

          const selectedStyle = isSelected(date) ? styles.daySelected : {};
          const todayStyle = isToday(date) ? styles.dayToday : {};
          const disabledStyle = isDisabled(date) ? styles.dayDisabled : {};
          const hasMealsStyle = hasMeals(date) ? modifiersStyles?.hasMeals || styles.dayHasMeals : {};

          return (
            <TouchableOpacity
              key={date.toISOString()}
              onPress={() => handleDateSelect(date)}
              disabled={isDisabled(date)}
              style={[
                styles.dayCell,
                selectedStyle,
                todayStyle,
                disabledStyle,
                hasMealsStyle,
              ]}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.dayText,
                  isSelected(date) && styles.dayTextSelected,
                  isToday(date) && !isSelected(date) && styles.dayTextToday,
                  isDisabled(date) && styles.dayTextDisabled,
                  hasMeals(date) && styles.dayTextHasMeals,
                ]}
              >
                {date.getDate()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    backgroundColor: "#ffffff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  navButton: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#ececf0",
  },
  monthLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#030213",
  },
  weekRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  weekDayCell: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 4,
  },
  weekDayText: {
    fontSize: 12,
    color: "#717182",
    fontWeight: "400",
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: "14.28%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    marginVertical: 2,
  },
  dayText: {
    fontSize: 14,
    color: "#030213",
    fontWeight: "400",
  },
  daySelected: {
    backgroundColor: "#030213",
  },
  dayTextSelected: {
    color: "#ffffff",
    fontWeight: "600",
  },
  dayToday: {
    backgroundColor: "#ececf0",
  },
  dayTextToday: {
    color: "#030213",
    fontWeight: "500",
  },
  dayDisabled: {
    opacity: 0.5,
  },
  dayTextDisabled: {
    color: "#717182",
  },
  dayHasMeals: {
    // Additional styling for days with meals
  },
  dayTextHasMeals: {
    fontWeight: "600",
    textDecorationLine: "underline",
  },
});
