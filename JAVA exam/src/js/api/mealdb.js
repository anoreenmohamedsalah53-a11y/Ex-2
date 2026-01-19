// src/js/api/mealdb.js

export class MealDBAPI {
    constructor() {
        this.baseURL = 'https://www.themealdb.com/api/json/v1/1/';
        this.cache = new Map();
    }

    async fetchData(endpoint) {
        // Check cache first
        if (this.cache.has(endpoint)) {
            return this.cache.get(endpoint);
        }

        try {
            const response = await fetch(`${this.baseURL}${endpoint}`);
            
            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }
            
            const data = await response.json();
            this.cache.set(endpoint, data);
            return data;
        } catch (error) {
            console.error('Failed to fetch from MealDB:', error);
            throw error;
        }
    }

    // Get 25 random meals (for homepage)
    async getRandomMeals(count = 25) {
        const meals = [];
        
        // TheMealDB doesn't have a direct endpoint for multiple random meals
        // So we'll fetch each one individually
        const promises = [];
        for (let i = 0; i < count; i++) {
            promises.push(this.fetchData('random.php'));
        }
        
        try {
            const results = await Promise.all(promises);
            results.forEach(result => {
                if (result.meals && result.meals[0]) {
                    meals.push(result.meals[0]);
                }
            });
            
            // Remove duplicates by id
            const uniqueMeals = [];
            const seenIds = new Set();
            
            meals.forEach(meal => {
                if (!seenIds.has(meal.idMeal)) {
                    seenIds.add(meal.idMeal);
                    uniqueMeals.push(meal);
                }
            });
            
            return uniqueMeals;
        } catch (error) {
            console.error('Error fetching random meals:', error);
            return [];
        }
    }

    // Get meal by ID
    async getMealById(id) {
        try {
            const data = await this.fetchData(`lookup.php?i=${id}`);
            return data.meals ? data.meals[0] : null;
        } catch (error) {
            console.error(`Error fetching meal ${id}:`, error);
            return null;
        }
    }

    // Search meals by name
    async searchMeals(query) {
        try {
            const data = await this.fetchData(`search.php?s=${encodeURIComponent(query)}`);
            return data.meals || [];
        } catch (error) {
            console.error(`Error searching for "${query}":`, error);
            return [];
        }
    }

    // Get meals by category
    async getMealsByCategory(category) {
        try {
            const data = await this.fetchData(`filter.php?c=${encodeURIComponent(category)}`);
            
            if (!data.meals) return [];
            
            // Fetch full details for each meal
            const mealPromises = data.meals.slice(0, 25).map(meal => 
                this.getMealById(meal.idMeal)
            );
            
            const meals = await Promise.all(mealPromises);
            return meals.filter(meal => meal !== null);
        } catch (error) {
            console.error(`Error fetching category "${category}":`, error);
            return [];
        }
    }

    // Get meals by area (cuisine)
    async getMealsByArea(area) {
        try {
            const data = await this.fetchData(`filter.php?a=${encodeURIComponent(area)}`);
            
            if (!data.meals) return [];
            
            // Fetch full details for each meal
            const mealPromises = data.meals.slice(0, 25).map(meal => 
                this.getMealById(meal.idMeal)
            );
            
            const meals = await Promise.all(mealPromises);
            return meals.filter(meal => meal !== null);
        } catch (error) {
            console.error(`Error fetching area "${area}":`, error);
            return [];
        }
    }

    // Get all categories
    async getCategories() {
        try {
            const data = await this.fetchData('categories.php');
            return data.categories || [];
        } catch (error) {
            console.error('Error fetching categories:', error);
            return [];
        }
    }

    // Get all areas
    async getAreas() {
        // TheMealDB doesn't have a direct endpoint for areas
        // We'll use a list of common areas
        const commonAreas = [
            'American', 'British', 'Canadian', 'Chinese', 'Dutch',
            'Egyptian', 'French', 'Greek', 'Indian', 'Irish',
            'Italian', 'Jamaican', 'Japanese', 'Malaysian', 'Mexican',
            'Moroccan', 'Polish', 'Portuguese', 'Russian', 'Spanish',
            'Thai', 'Tunisian', 'Turkish', 'Vietnamese'
        ];
        
        return commonAreas;
    }

    // Calculate nutrition (estimated - TheMealDB doesn't provide nutrition data)
    estimateNutrition(meal) {
      
        const ingredientsCount = Object.keys(meal)
            .filter(key => key.startsWith('strIngredient') && meal[key])
            .length;
        

        return {
            calories: ingredientsCount * 100, 
            protein: ingredientsCount * 8,    
            carbs: ingredientsCount * 12,     
            fat: ingredientsCount * 5         
        };
    }
}