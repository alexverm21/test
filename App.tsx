import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type ZodiacKey =
  | 'Овен'
  | 'Телец'
  | 'Близнецы'
  | 'Рак'
  | 'Лев'
  | 'Дева'
  | 'Весы'
  | 'Скорпион'
  | 'Стрелец'
  | 'Козерог'
  | 'Водолей'
  | 'Рыбы';

type Forecast = {
  city: string;
  temp: number;
  wind: number;
  weatherCode: number;
  min: number;
  max: number;
};

const zodiacRanges: Array<{ sign: ZodiacKey; start: [number, number]; end: [number, number] }> = [
  { sign: 'Козерог', start: [12, 22], end: [1, 19] },
  { sign: 'Водолей', start: [1, 20], end: [2, 18] },
  { sign: 'Рыбы', start: [2, 19], end: [3, 20] },
  { sign: 'Овен', start: [3, 21], end: [4, 19] },
  { sign: 'Телец', start: [4, 20], end: [5, 20] },
  { sign: 'Близнецы', start: [5, 21], end: [6, 20] },
  { sign: 'Рак', start: [6, 21], end: [7, 22] },
  { sign: 'Лев', start: [7, 23], end: [8, 22] },
  { sign: 'Дева', start: [8, 23], end: [9, 22] },
  { sign: 'Весы', start: [9, 23], end: [10, 22] },
  { sign: 'Скорпион', start: [10, 23], end: [11, 21] },
  { sign: 'Стрелец', start: [11, 22], end: [12, 21] },
];

const horoscopeBySign: Record<ZodiacKey, string> = {
  Овен: 'Сегодня важно действовать смело, но сохранять терпение в деталях.',
  Телец: 'День хорошо подходит для спокойных решений и заботы о себе.',
  Близнецы: 'Общение и новые идеи принесут приятные возможности.',
  Рак: 'Прислушайтесь к интуиции — она подскажет верное направление.',
  Лев: 'Ваше лидерство сегодня особенно заметно, делитесь энергией с другими.',
  Дева: 'Фокус на порядке и небольших шагах даст ощутимый результат.',
  Весы: 'Ищите баланс между работой и личным временем — он ключ к успеху.',
  Скорпион: 'Сила дня в концентрации: завершите важное, не распыляясь.',
  Стрелец: 'Подходящий момент расширить горизонты и попробовать новое.',
  Козерог: 'Практичность и дисциплина помогут уверенно пройти день.',
  Водолей: 'Нестандартный взгляд сегодня может стать вашим преимуществом.',
  Рыбы: 'Творческий подход и мягкость в общении откроют нужные двери.',
};

const zodiacCityMap: Record<ZodiacKey, { city: string; lat: number; lon: number }> = {
  Овен: { city: 'Берлин', lat: 52.52, lon: 13.41 },
  Телец: { city: 'Париж', lat: 48.86, lon: 2.35 },
  Близнецы: { city: 'Лондон', lat: 51.51, lon: -0.13 },
  Рак: { city: 'Амстердам', lat: 52.37, lon: 4.9 },
  Лев: { city: 'Рим', lat: 41.9, lon: 12.5 },
  Дева: { city: 'Варшава', lat: 52.23, lon: 21.01 },
  Весы: { city: 'Прага', lat: 50.08, lon: 14.43 },
  Скорпион: { city: 'Вена', lat: 48.2, lon: 16.37 },
  Стрелец: { city: 'Мадрид', lat: 40.42, lon: -3.7 },
  Козерог: { city: 'Хельсинки', lat: 60.17, lon: 24.94 },
  Водолей: { city: 'Стокгольм', lat: 59.33, lon: 18.07 },
  Рыбы: { city: 'Лиссабон', lat: 38.72, lon: -9.14 },
};

const weatherCodeToText = (code: number): string => {
  if (code === 0) return 'Ясно';
  if ([1, 2, 3].includes(code)) return 'Облачно';
  if ([45, 48].includes(code)) return 'Туман';
  if ([51, 53, 55, 56, 57].includes(code)) return 'Морось';
  if ([61, 63, 65, 66, 67].includes(code)) return 'Дождь';
  if ([71, 73, 75, 77].includes(code)) return 'Снег';
  if ([80, 81, 82].includes(code)) return 'Ливни';
  if ([95, 96, 99].includes(code)) return 'Гроза';
  return 'Переменная погода';
};

const getZodiacSign = (month: number, day: number): ZodiacKey | null => {
  for (const range of zodiacRanges) {
    const [startMonth, startDay] = range.start;
    const [endMonth, endDay] = range.end;

    const startsInYear = month === startMonth && day >= startDay;
    const endsNextYear = month === endMonth && day <= endDay;
    const withinNormalRange =
      startMonth < endMonth &&
      (month > startMonth || (month === startMonth && day >= startDay)) &&
      (month < endMonth || (month === endMonth && day <= endDay));

    if (startsInYear || endsNextYear || withinNormalRange) {
      return range.sign;
    }
  }

  return null;
};

const isValidDate = (day: number, month: number, year: number): boolean => {
  if (!Number.isInteger(day) || !Number.isInteger(month) || !Number.isInteger(year)) return false;
  if (year < 1900 || year > new Date().getFullYear()) return false;
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
};

export default function App() {
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [loading, setLoading] = useState(false);
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [error, setError] = useState<string | null>(null);

  const zodiacSign = useMemo(() => {
    const d = Number(day);
    const m = Number(month);
    const y = Number(year);

    if (!isValidDate(d, m, y)) return null;
    return getZodiacSign(m, d);
  }, [day, month, year]);

  const loadForecast = async () => {
    if (!zodiacSign) {
      setError('Введите корректную дату рождения (ДД.ММ.ГГГГ).');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const city = zodiacCityMap[zodiacSign];
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`,
      );

      if (!response.ok) {
        throw new Error('Не удалось загрузить погоду.');
      }

      const data = await response.json();

      setForecast({
        city: city.city,
        temp: data.current.temperature_2m,
        wind: data.current.wind_speed_10m,
        weatherCode: data.current.weather_code,
        min: data.daily.temperature_2m_min[0],
        max: data.daily.temperature_2m_max[0],
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Произошла неизвестная ошибка.');
      setForecast(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior={Platform.select({ ios: 'padding', android: undefined })} style={styles.container}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Гороскоп + Погода</Text>
          <Text style={styles.subtitle}>Введите дату рождения и получите прогноз на сегодня</Text>

          <View style={styles.row}>
            <TextInput
              style={styles.input}
              placeholder="ДД"
              keyboardType="number-pad"
              maxLength={2}
              value={day}
              onChangeText={setDay}
            />
            <TextInput
              style={styles.input}
              placeholder="ММ"
              keyboardType="number-pad"
              maxLength={2}
              value={month}
              onChangeText={setMonth}
            />
            <TextInput
              style={styles.input}
              placeholder="ГГГГ"
              keyboardType="number-pad"
              maxLength={4}
              value={year}
              onChangeText={setYear}
            />
          </View>

          <Pressable style={styles.button} onPress={loadForecast}>
            <Text style={styles.buttonText}>Показать прогноз</Text>
          </Pressable>

          {loading && <ActivityIndicator size="large" color="#4f46e5" style={styles.loader} />}

          {error && <Text style={styles.error}>{error}</Text>}

          {zodiacSign && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Ваш знак: {zodiacSign}</Text>
              <Text style={styles.cardText}>{horoscopeBySign[zodiacSign]}</Text>
            </View>
          )}

          {forecast && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Погода на сегодня: {forecast.city}</Text>
              <Text style={styles.cardText}>Сейчас: {Math.round(forecast.temp)}°C</Text>
              <Text style={styles.cardText}>
                Мин/Макс: {Math.round(forecast.min)}°C / {Math.round(forecast.max)}°C
              </Text>
              <Text style={styles.cardText}>Ветер: {Math.round(forecast.wind)} км/ч</Text>
              <Text style={styles.cardText}>Состояние: {weatherCodeToText(forecast.weatherCode)}</Text>
              <Text style={styles.hint}>Город выбирается по знаку зодиака, рассчитанному из даты рождения.</Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f7ff',
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1f2937',
  },
  subtitle: {
    fontSize: 15,
    color: '#4b5563',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 18,
  },
  button: {
    backgroundColor: '#4f46e5',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  loader: {
    marginTop: 8,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  cardText: {
    fontSize: 15,
    color: '#1f2937',
  },
  hint: {
    fontSize: 12,
    color: '#6b7280',
  },
  error: {
    color: '#b91c1c',
    fontWeight: '600',
  },
});
