import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ForecastDay from './components/ForecastDay';
import { describeWeather } from './weatherCodes';

type Place = {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
};

type Weather = {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    weather_code: number;
    wind_speed_10m: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
};

const DEFAULT_PLACE: Place = {
  name: 'Tashkent',
  country: 'Uzbekistan',
  latitude: 41.26465,
  longitude: 69.21627,
};

const forecastUrl = (latitude: number, longitude: number) =>
  `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
  '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m' +
  '&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto';

const dayName = (isoDate: string, index: number) => {
  if (index === 0) return 'Today';
  const date = new Date(`${isoDate}T12:00:00`);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
};

export default function App() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [place, setPlace] = useState<Place | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadWeather(DEFAULT_PLACE);
  }, []);

  const loadWeather = async (target: Place) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(forecastUrl(target.latitude, target.longitude));
      const data = await response.json();
      setPlace(target);
      setWeather(data);
    } catch {
      setError('Could not load the weather. Check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  const search = async () => {
    const name = query.trim();
    if (!name) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=en&format=json`
      );
      const data = await response.json();
      const first = data.results?.[0];
      if (!first) {
        setError(`"${name}" not found. Try another city.`);
        return;
      }
      await loadWeather({
        name: first.name,
        country: first.country ?? '',
        latitude: first.latitude,
        longitude: first.longitude,
      });
    } catch {
      setError('Search failed. Check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <Text style={styles.title}>SkyCast</Text>
          <Text style={styles.subtitle}>Weather anywhere in the world</Text>
        </View>

        <View style={[styles.searchBar, { paddingTop: 16 }]}>
          <TextInput
            style={styles.input}
            placeholder="Search a city..."
            placeholderTextColor="#9EA3AE"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={search}
            returnKeyType="search"
          />
          <Pressable
            style={({ pressed }) => [styles.searchButton, pressed && { opacity: 0.7 }]}
            onPress={search}
          >
            <Text style={styles.searchButtonText}>→</Text>
          </Pressable>
        </View>

        {error && (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {loading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color="#F2C14E" />
          </View>
        ) : (
          weather &&
          place && (
            <ScrollView
              style={styles.flex}
              contentContainerStyle={[
                styles.content,
                { paddingBottom: insets.bottom + 20 },
              ]}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.currentCard}>
                <Text style={styles.city}>
                  {place.name}
                  {place.country ? `, ${place.country}` : ''}
                </Text>
                <Text style={styles.temp}>
                  {Math.round(weather.current.temperature_2m)}°
                </Text>
                <Text style={styles.condition}>
                  {describeWeather(weather.current.weather_code)}
                </Text>
                <View style={styles.detailsRow}>
                  <Text style={styles.detail}>
                    Humidity {weather.current.relative_humidity_2m}%
                  </Text>
                  <Text style={styles.detail}>
                    Wind {Math.round(weather.current.wind_speed_10m)} km/h
                  </Text>
                </View>
              </View>

              <Text style={styles.sectionTitle}>5-day forecast</Text>
              <View style={styles.forecastList}>
                {weather.daily.time.map((date, index) => (
                  <ForecastDay
                    key={date}
                    day={dayName(date, index)}
                    label={describeWeather(weather.daily.weather_code[index])}
                    min={weather.daily.temperature_2m_min[index]}
                    max={weather.daily.temperature_2m_max[index]}
                  />
                ))}
              </View>
            </ScrollView>
          )
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screen: {
    flex: 1,
    backgroundColor: '#F2F3F5',
  },
  header: {
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: '#1F1F1F',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#E0A32E',
    marginTop: 4,
  },
  searchBar: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
  },
  input: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 13,
    fontSize: 16,
    color: '#1F1F1F',
    shadowColor: '#1F1F1F',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  searchButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F2C14E',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#E0A32E',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  searchButtonText: {
    color: '#3F3222',
    fontSize: 22,
    fontWeight: '700',
  },
  errorCard: {
    marginHorizontal: 20,
    marginTop: 16,
    backgroundColor: '#FDECEC',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  errorText: {
    color: '#C0392B',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 10,
  },
  currentCard: {
    backgroundColor: '#F2C14E',
    borderRadius: 24,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
    shadowColor: '#E0A32E',
    shadowOpacity: 0.3,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  city: {
    fontSize: 18,
    fontWeight: '700',
    color: '#3F3222',
  },
  temp: {
    fontSize: 76,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 8,
  },
  condition: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3F3222',
    marginTop: 2,
  },
  detailsRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 16,
  },
  detail: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5C4A1E',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F1F1F',
    marginTop: 10,
  },
  forecastList: {
    gap: 10,
  },
});
