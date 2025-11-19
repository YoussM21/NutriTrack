import { ViewStyle, TextStyle } from 'react-native';

export function cn(...styles: (ViewStyle | TextStyle | false | undefined | null)[]): ViewStyle | TextStyle {
  return Object.assign({}, ...styles.filter(Boolean));
}

