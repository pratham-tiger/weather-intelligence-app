import { ForecastData, PlanningInsight, UnitSystem } from '../types/weather';

export function generatePlanningInsights(
  data: ForecastData,
  unitSystem: UnitSystem
): PlanningInsight[] {
  const insights: PlanningInsight[] = [];
  const current = data.current;
  const today = data.daily[0];
  const next24Hours = data.hourly.slice(0, 24);

  // 1. Umbrella / Rain Recommendation
  const maxPrecipProbToday = today?.precipitationProbabilityMax ?? 0;
  const currentPrecip = current.precipitation;
  const maxPrecipProbNext12h = Math.max(...next24Hours.slice(0, 12).map((h) => h.precipitationProbability), 0);

  if (currentPrecip > 0.5 || maxPrecipProbNext12h >= 60) {
    insights.push({
      type: 'umbrella',
      severity: 'alert',
      title: 'Bring an Umbrella!',
      message: `High chance of rain (${maxPrecipProbNext12h}% in the coming hours). Carry an umbrella and wear water-resistant shoes.`,
      iconName: 'Umbrella',
      actionableText: 'Rain expected today',
    });
  } else if (maxPrecipProbToday >= 35) {
    insights.push({
      type: 'umbrella',
      severity: 'warning',
      title: 'Pack a Compact Umbrella',
      message: `There's a ${maxPrecipProbToday}% chance of light rain or showers later today. An umbrella is recommended just in case.`,
      iconName: 'Umbrella',
      actionableText: 'Moderate rain chance',
    });
  } else if (maxPrecipProbToday < 15) {
    insights.push({
      type: 'umbrella',
      severity: 'success',
      title: 'No Rain Expected',
      message: 'Clear dry conditions ahead with under 15% precipitation probability. Leave the umbrella at home!',
      iconName: 'Sun',
      actionableText: 'Dry day',
    });
  }

  // 2. Clothing & Outerwear Guidance
  const tempC = current.temperature;
  const apparentTempC = current.apparentTemperature;
  
  if (apparentTempC <= 0) {
    insights.push({
      type: 'clothing',
      severity: 'alert',
      title: 'Freezing Weather - Heavy Coat',
      message: 'Sub-zero temperatures! Dress in warm layers with a heavy winter coat, thermal innerwear, gloves, scarf, and a warm beanie.',
      iconName: 'Shirt',
      actionableText: 'Heavy coat & gloves',
    });
  } else if (apparentTempC < 12) {
    insights.push({
      type: 'clothing',
      severity: 'warning',
      title: 'Chilly Conditions - Jacket Required',
      message: 'Crisp, cool air. A warm jacket, sweater, or fleece coat is ideal for comfortable outdoor walks.',
      iconName: 'Shirt',
      actionableText: 'Jacket or sweater',
    });
  } else if (apparentTempC <= 22) {
    insights.push({
      type: 'clothing',
      severity: 'info',
      title: 'Mild & Comfortable Clothing',
      message: 'Pleasant temperature! Long sleeves, light hoodie, or layered shirt will keep you comfortable throughout the day.',
      iconName: 'Shirt',
      actionableText: 'Light layers',
    });
  } else if (apparentTempC < 30) {
    insights.push({
      type: 'clothing',
      severity: 'success',
      title: 'Warm Weather - Breathable Attire',
      message: 'Warm and sunny! Light cotton t-shirts, shorts, or breathable summer outfits are recommended.',
      iconName: 'Shirt',
      actionableText: 'Light breathable clothes',
    });
  } else {
    insights.push({
      type: 'clothing',
      severity: 'alert',
      title: 'Hot & Humid - Stay Cool & Hydrated',
      message: 'High heat index! Wear loose, light-colored clothing, stay hydrated with plenty of water, and stay in shaded or air-conditioned areas.',
      iconName: 'Flame',
      actionableText: 'Hydrate & stay cool',
    });
  }

  // 3. UV Index Protection Guidance
  const maxUvToday = today?.uvIndexMax ?? 0;
  if (maxUvToday >= 8) {
    insights.push({
      type: 'uv',
      severity: 'alert',
      title: `Very High UV Index (${maxUvToday.toFixed(1)})`,
      message: 'Unprotected skin and eyes can burn quickly! Apply SPF 50+ broad spectrum sunscreen, wear UV-blocking sunglasses and a wide-brim hat.',
      iconName: 'Sun',
      actionableText: 'SPF 50+ & sunglasses required',
    });
  } else if (maxUvToday >= 5) {
    insights.push({
      type: 'uv',
      severity: 'warning',
      title: `Moderate UV Index (${maxUvToday.toFixed(1)})`,
      message: 'Moderate sun exposure. Seek shade during midday peak hours (11am - 3pm) and wear SPF 30+ sunscreen.',
      iconName: 'Sun',
      actionableText: 'Apply SPF 30+',
    });
  }

  // 4. Wind Advisory
  // windSpeed in km/h from Open-Meteo
  const windKmh = current.windSpeed;
  const gustsKmh = current.windGusts;
  if (gustsKmh > 50 || windKmh > 35) {
    insights.push({
      type: 'wind',
      severity: 'warning',
      title: `Breezy Wind Gusts (${Math.round(gustsKmh)} km/h)`,
      message: 'Strong wind gusts detected. Secure loose outdoor furniture or light patio items, and hold onto hats or light items.',
      iconName: 'Wind',
      actionableText: 'Wind gust alert',
    });
  }

  // 5. Best Outdoor Window / Activity Recommendation
  if (next24Hours.length > 0) {
    const dryComfortableHours = next24Hours.filter(
      (h) => h.precipitationProbability < 20 && h.temperature >= 15 && h.temperature <= 26 && h.windSpeed < 25
    );

    if (dryComfortableHours.length > 0) {
      const bestHour = dryComfortableHours[0];
      insights.push({
        type: 'activity',
        severity: 'success',
        title: `Prime Time for Outdoor Plans: ${bestHour.hourLabel}`,
        message: `Ideal weather window around ${bestHour.hourLabel} with comfortable ${Math.round(
          unitSystem === 'imperial' ? (bestHour.temperature * 9) / 5 + 32 : bestHour.temperature
        )}° and clear skies for jogging, walking, or sports.`,
        iconName: 'Activity',
        actionableText: `Great conditions at ${bestHour.hourLabel}`,
      });
    } else if (maxPrecipProbToday > 70) {
      insights.push({
        type: 'activity',
        severity: 'info',
        title: 'Ideal Day for Indoor Activities',
        message: 'Persistent dampness or rain makes today a great occasion for visiting indoor venues, cafes, fitness centers, or cozy indoor work.',
        iconName: 'Home',
        actionableText: 'Indoor plans suggested',
      });
    }
  }

  return insights;
}
