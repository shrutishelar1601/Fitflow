// The suggested daily meal plan. It is only a suggestion: nothing here
// counts toward the day's totals until the user logs that they ate it.

export const MEALS = ['Breakfast', 'Lunch', 'Snack', 'Dinner']

export function mealPlan(diet = 'any') {
  const veg = diet === 'vegetarian'
  return {
    Breakfast: { time: '08:00', items: [['oats', 40], ['milk2', 250], ['banana', 118]] },
    Lunch: { time: '13:00', items: [['rice-brown', 150], ['lentils', 200], ['curd', 150]] },
    Snack: { time: '16:30', items: [['apple', 182], ['peanut-butter', 16]] },
    Dinner: {
      time: '20:00',
      items: veg
        ? [['paneer', 100], ['rice-white', 150], ['broccoli', 90]]
        : [['chicken', 120], ['rice-white', 150], ['broccoli', 90]],
    },
  }
}
