# SkyCast

A clean, minimal weather app built with React Native (Expo). Search any city in the world and see current conditions plus a 5-day forecast — powered by the free [Open-Meteo API](https://open-meteo.com) (no API key required).

## Features

- Search any city worldwide via Open-Meteo geocoding
- Current weather: temperature, conditions, humidity, wind speed
- 5-day forecast with min/max temperatures
- Friendly "taskly" style UI with a warm yellow accent (matches the TaskFlow design family)
- Loading and error states with clear feedback
- Defaults to Tashkent on first launch

## Tech Stack

- [Expo](https://expo.dev) (SDK 58) + React Native 0.88
- TypeScript
- Open-Meteo forecast + geocoding APIs (free, keyless)
- react-native-safe-area-context

## Getting Started

```bash
npm install
npx expo start
```

Then open the app with [Expo Go](https://expo.dev/go) on your phone (scan the QR code, or enter the URL manually).

## Project Structure

```
App.tsx                  # Main screen: search, current weather, forecast
components/
  ForecastDay.tsx        # Single forecast row card
weatherCodes.ts          # WMO weather code to description mapping
```

## Screenshots

Coming soon.
