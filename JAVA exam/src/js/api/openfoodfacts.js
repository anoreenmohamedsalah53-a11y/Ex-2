// src/js/api/openfoodfacts.js
export class OpenFoodFactsAPI {
    constructor() {
        this.baseURL = 'https://world.openfoodfacts.org/api/v2';
        this.cache = new Map();
    }

    async fetchData(url) {
        
        if (this.cache.has(url)) {
            return this.cache.get(url);
        }

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }
            const data = await response.json();
            this.cache.set(url, data);
            return data;
        } catch (error) {
            console.error('Error fetching from OpenFoodFacts:', error);
            throw error;
        }
    }

    async searchProducts(query) {
        try {
            const url = `${this.baseURL}/search?search_terms=${encodeURIComponent(query)}&page_size=20&json=true&fields=product_name,brands,nutriments,image_url,nutriscore_grade,nova_group,nutrition_grades`;
            const data = await this.fetchData(url);
            return data.products || [];
        } catch (error) {
            console.error('Error searching products:', error);
            return [];
        }
    }

    async getProductByBarcode(barcode) {
        try {
            const url = `${this.baseURL}/product/${barcode}.json?fields=product_name,brands,nutriments,image_url,nutriscore_grade,nova_group,nutrition_grades,quantity`;
            const data = await this.fetchData(url);
            return data.product || null;
        } catch (error) {
            console.error('Error fetching product by barcode:', error);
            return null;
        }
    }

    parseNutrition(product) {
        if (!product) return null;

        return {
            name: product.product_name || product.product_name_fr || 'Unknown Product',
            brand: product.brands || product.brands_tags?.[0] || 'Unknown Brand',
            calories: product.nutriments?.['energy-kcal_100g'] || 
                     product.nutriments?.['energy-kcal'] || 
                     product.nutriments?.['energy'] || 0,
            protein: product.nutriments?.proteins_100g || product.nutriments?.proteins || 0,
            carbs: product.nutriments?.carbohydrates_100g || product.nutriments?.carbohydrates || 0,
            fat: product.nutriments?.fat_100g || product.nutriments?.fat || 0,
            sugar: product.nutriments?.sugars_100g || product.nutriments?.sugars || 0,
            image: product.image_url || product.image_front_url || 
                  product.image_small_url || 'https://via.placeholder.com/200',
            nutriscore: product.nutriscore_grade?.toUpperCase() || 
                       product.nutrition_grades?.toUpperCase() || 'N/A',
            nova: product.nova_group || 0,
            quantity: product.quantity || '100g',
            barcode: product.code || ''
        };
    }
}