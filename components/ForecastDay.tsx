import { StyleSheet, Text, View } from 'react-native';

type ForecastDayProps = {
  day: string;
  label: string;
  min: number;
  max: number;
};

export default function ForecastDay({ day, label, min, max }: ForecastDayProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.day}>{day}</Text>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      <Text style={styles.temps}>
        {Math.round(max)}° / {Math.round(min)}°
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    shadowColor: '#1F1F1F',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  day: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: '#1F1F1F',
  },
  label: {
    flex: 2,
    fontSize: 14,
    color: '#9EA3AE',
  },
  temps: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: '#1F1F1F',
    textAlign: 'right',
  },
});
