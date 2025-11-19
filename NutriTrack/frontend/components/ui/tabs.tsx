import * as React from 'react';
import { View, Text, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { cn } from './utils';

interface TabsContextValue {
  value: string;
  onValueChange: (value: string) => void;
}

const TabsContext = React.createContext<TabsContextValue | undefined>(undefined);

interface TabsProps {
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
  className?: string;
  style?: ViewStyle;
}

export function Tabs({ 
  defaultValue, 
  value: controlledValue, 
  onValueChange, 
  children, 
  style 
}: TabsProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue || '');
  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : internalValue;

  const handleValueChange = (newValue: string) => {
    if (!isControlled) {
      setInternalValue(newValue);
    }
    onValueChange?.(newValue);
  };

  return (
    <TabsContext.Provider value={{ value: currentValue, onValueChange: handleValueChange }}>
      <View style={cn({ flexDirection: 'column' }, style)}>
        {children}
      </View>
    </TabsContext.Provider>
  );
}

interface TabsListProps {
  children: React.ReactNode;
  className?: string;
  style?: ViewStyle;
}

export function TabsList({ children, style }: TabsListProps) {
  return (
    <View 
      style={cn(
        {
          backgroundColor: '#ececf0', // bg-muted
          flexDirection: 'row',
          height: 36,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 12, // rounded-xl
          padding: 3,
          width: '100%',
        },
        style
      )}
    >
      {children}
    </View>
  );
}

interface TabsTriggerProps {
  value: string;
  children: React.ReactNode;
  className?: string;
  style?: ViewStyle;
  disabled?: boolean;
}

export function TabsTrigger({ value, children, style, disabled }: TabsTriggerProps) {
  const context = React.useContext(TabsContext);
  if (!context) {
    throw new Error('TabsTrigger must be used within Tabs');
  }

  const isActive = context.value === value;

  return (
    <TouchableOpacity
      onPress={() => !disabled && context.onValueChange(value)}
      disabled={disabled}
      activeOpacity={0.7}
      style={cn(
        {
          flex: 1,
          height: '100%',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 12, // rounded-xl
          paddingHorizontal: 8,
          paddingVertical: 4,
          borderWidth: 1,
          borderColor: isActive ? 'rgba(0, 0, 0, 0.1)' : 'transparent',
          backgroundColor: isActive ? '#ffffff' : 'transparent', // bg-card when active
          opacity: disabled ? 0.5 : 1,
        },
        style
      )}
    >
      <Text
        style={cn(
          {
            fontSize: 14,
            fontWeight: isActive ? '500' : '400',
            color: isActive ? '#030213' : '#717182', // text-foreground when active, text-muted-foreground otherwise
          } as TextStyle
        )}
      >
        {children}
      </Text>
    </TouchableOpacity>
  );
}

interface TabsContentProps {
  value: string;
  children: React.ReactNode;
  className?: string;
  style?: ViewStyle;
}

export function TabsContent({ value, children, style }: TabsContentProps) {
  const context = React.useContext(TabsContext);
  if (!context) {
    throw new Error('TabsContent must be used within Tabs');
  }

  if (context.value !== value) {
    return null;
  }

  return (
    <View style={cn({}, style)}>
      {children}
    </View>
  );
}

