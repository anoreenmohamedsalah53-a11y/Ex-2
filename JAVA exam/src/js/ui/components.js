

export class UIComponents {
    constructor() {
        // Cache DOM elements
        this.elements = {
            loadingOverlay: document.getElementById('app-loading-overlay'),
            recipesGrid: document.getElementById('recipes-grid'),
            categoriesGrid: document.getElementById('categories-grid'),
            recipesCount: document.getElementById('recipes-count'),
            searchInput: document.getElementById('search-input'),
            mealDetailsSection: document.getElementById('meal-details'),
            allRecipesSection: document.getElementById('all-recipes-section'),
            mealCategoriesSection: document.getElementById('meal-categories-section'),
            searchFiltersSection: document.getElementById('search-filters-section'),
            productsSection: document.getElementById('products-section'),
            foodlogSection: document.getElementById('foodlog-section'),
            loggedItemsList: document.getElementById('logged-items-list'),
            backToMealsBtn: document.getElementById('back-to-meals-btn'),
            logMealBtn: document.getElementById('log-meal-btn')
        };
    }

    // =========== Loading States ============
    
    showLoading() {
        if (this.elements.loadingOverlay) {
            this.elements.loadingOverlay.style.display = 'flex';
        }
    }

    hideLoading() {
        if (this.elements.loadingOverlay) {
            this.elements.loadingOverlay.style.display = 'none';
        }
    }

    showLoadingSpinner(container) {
        const spinner = `
            <div class="flex items-center justify-center py-12">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
            </div>
        `;
        
        if (container) {
            container.innerHTML = spinner;
        }
    }

    
    showEmptyState(container, message = 'No items found', subMessage = 'Try searching for something else') {
        const emptyState = `
            <div class="flex flex-col items-center justify-center py-12 text-center">
                <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <i class="fa-solid fa-search text-gray-400 text-2xl"></i>
                </div>
                <p class="text-gray-500 text-lg">${message}</p>
                <p class="text-gray-400 text-sm mt-2">${subMessage}</p>
            </div>
        `;
        
        if (container) {
            container.innerHTML = emptyState;
        }
    }

    
    createRecipeCard(meal) {
        const category = meal.strCategory || 'Unknown';
        const area = meal.strArea || 'Unknown';
        
        return `
            <div class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" 
                 data-meal-id="${meal.idMeal}">
                <div class="relative h-48 overflow-hidden">
                    <img 
                        class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        src="${meal.strMealThumb || 'https://via.placeholder.com/400x300'}"
                        alt="${meal.strMeal}"
                        loading="lazy"
                    />
                    <div class="absolute bottom-3 left-3 flex gap-2">
                        <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700">
                            ${category}
                        </span>
                        <span class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white">
                            ${area}
                        </span>
                    </div>
                </div>
                <div class="p-4">
                    <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">
                        ${meal.strMeal}
                    </h3>
                    <p class="text-xs text-gray-600 mb-3 line-clamp-2">
                        ${meal.strInstructions ? meal.strInstructions.substring(0, 100) + '...' : 'No description available'}
                    </p>
                    <div class="flex items-center justify-between text-xs">
                        <span class="font-semibold text-gray-900">
                            <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
                            ${category}
                        </span>
                        <span class="font-semibold text-gray-500">
                            <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
                            ${area}
                        </span>
                    </div>
                </div>
            </div>
        `;
    }

    renderRecipes(meals, container) {
        if (!meals || meals.length === 0) {
            this.showEmptyState(container, 'No recipes found', 'Try a different search or category');
            return;
        }

        const cards = meals.map(meal => this.createRecipeCard(meal)).join('');
        container.innerHTML = cards;
    }

    
    createCategoryCard(category) {
        const iconMap = {
            'Beef': 'fa-drumstick-bite',
            'Chicken': 'fa-drumstick',
            'Dessert': 'fa-ice-cream',
            'Lamb': 'fa-bacon',
            'Pasta': 'fa-plate-wheat',
            'Pork': 'fa-bacon',
            'Seafood': 'fa-fish',
            'Side': 'fa-bowl-food',
            'Starter': 'fa-utensils',
            'Vegan': 'fa-leaf',
            'Vegetarian': 'fa-seedling',
            'Breakfast': 'fa-sun',
            'Goat': 'fa-cow',
            'Miscellaneous': 'fa-ellipsis'
        };

        const icon = iconMap[category.strCategory] || 'fa-utensils';

        return `
            <div class="category-card bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3 border border-emerald-200 hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all group" 
                 data-category="${category.strCategory}">
                <div class="flex items-center gap-2.5">
                    <div class="text-white w-9 h-9 bg-gradient-to-br from-emerald-400 to-green-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                        <i class="fa-solid ${icon}"></i>
                    </div>
                    <div>
                        <h3 class="text-sm font-bold text-gray-900">${category.strCategory}</h3>
                        <p class="text-xs text-gray-500">${category.strCategoryDescription ? category.strCategoryDescription.substring(0, 30) + '...' : ''}</p>
                    </div>
                </div>
            </div>
        `;
    }

    renderCategories(categories, container) {
        if (!categories || categories.length === 0) {
            container.innerHTML = '<p class="text-gray-500">No categories found</p>';
            return;
        }

        const cards = categories.map(cat => this.createCategoryCard(cat)).join('');
        container.innerHTML = cards;
    }


    
    renderMealDetails(meal) {
        if (!meal) {
            this.showEmptyState(this.elements.mealDetailsSection, 'Meal not found');
            return;
        }

        const ingredients = [];
        for (let i = 1; i <= 20; i++) {
            const ingredient = meal[`strIngredient${i}`];
            const measure = meal[`strMeasure${i}`];
            
            if (ingredient && ingredient.trim()) {
                ingredients.push({ ingredient, measure: measure || '' });
            }
        }

       
        const instructions = meal.strInstructions ? 
            meal.strInstructions.split('\r\n').filter(step => step.trim()) : 
            ['No instructions available'];

        
        const ingredientsHTML = ingredients.map(item => `
            <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">
                <input type="checkbox" class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300">
                <span class="text-gray-700">
                    <span class="font-medium text-gray-900">${item.measure}</span> ${item.ingredient}
                </span>
            </div>
        `).join('');

    
        const instructionsHTML = instructions.map((step, index) => `
            <div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors">
                <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
                    ${index + 1}
                </div>
                <p class="text-gray-700 leading-relaxed pt-2">${step}</p>
            </div>
        `).join('');

       
        const detailsHTML = `
            <!-- Back Button -->
            <button id="back-to-meals-btn" class="flex items-center gap-2 text-gray-600 hover:text-emerald-600 font-medium mb-6 transition-colors">
                <i class="fa-solid fa-arrow-left"></i>
                <span>Back to Recipes</span>
            </button>

            <!-- Hero Section -->
            <div class="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
                <div class="relative h-80 md:h-96">
                    <img
                        src="${meal.strMealThumb}"
                        alt="${meal.strMeal}"
                        class="w-full h-full object-cover"
                    />
                    <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                    <div class="absolute bottom-0 left-0 right-0 p-8">
                        <div class="flex items-center gap-3 mb-3">
                            <span class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full">
                                ${meal.strCategory}
                            </span>
                            <span class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full">
                                ${meal.strArea}
                            </span>
                        </div>
                        <h1 class="text-3xl md:text-4xl font-bold text-white mb-2">${meal.strMeal}</h1>
                        <div class="flex items-center gap-6 text-white/90">
                            <span class="flex items-center gap-2">
                                <i class="fa-solid fa-utensils"></i>
                                <span>${ingredients.length} ingredients</span>
                            </span>
                            <span class="flex items-center gap-2">
                                <i class="fa-solid fa-fire"></i>
                                <span>${ingredients.length * 100} cal (est.)</span>
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Action Buttons -->
            <div class="flex flex-wrap gap-3 mb-8">
                <button id="log-meal-btn" 
                        class="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all"
                        data-meal-id="${meal.idMeal}">
                    <i class="fa-solid fa-clipboard-list"></i>
                    <span>Log This Meal</span>
                </button>
            </div>

            <!-- Main Content Grid -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <!-- Left Column -->
                <div class="lg:col-span-2 space-y-8">
                    <!-- Ingredients -->
                    <div class="bg-white rounded-2xl shadow-lg p-6">
                        <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <i class="fa-solid fa-list-check text-emerald-600"></i>
                            Ingredients
                            <span class="text-sm font-normal text-gray-500 ml-auto">${ingredients.length} items</span>
                        </h2>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                            ${ingredientsHTML}
                        </div>
                    </div>

                    <!-- Instructions -->
                    <div class="bg-white rounded-2xl shadow-lg p-6">
                        <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <i class="fa-solid fa-shoe-prints text-emerald-600"></i>
                            Instructions
                        </h2>
                        <div class="space-y-4">
                            ${instructionsHTML}
                        </div>
                    </div>

                    <!-- Video Section -->
                    ${meal.strYoutube ? `
                    <div class="bg-white rounded-2xl shadow-lg p-6">
                        <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <i class="fa-solid fa-video text-red-500"></i>
                            Video Tutorial
                        </h2>
                        <div class="relative aspect-video rounded-xl overflow-hidden bg-gray-100">
                            <iframe
                                src="https://www.youtube.com/embed/${meal.strYoutube.split('v=')[1]}"
                                class="absolute inset-0 w-full h-full"
                                frameborder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowfullscreen>
                            </iframe>
                        </div>
                    </div>
                    ` : ''}
                </div>

                <!-- Right Column - Nutrition -->
                <div class="space-y-6">
                    <div class="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                        <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <i class="fa-solid fa-chart-pie text-emerald-600"></i>
                            Nutrition Facts (Estimated)
                        </h2>
                        <div id="nutrition-facts-container">
                            <p class="text-sm text-gray-500 mb-4">Per serving</p>

                            <div class="text-center py-4 mb-4 bg-linear-to-br from-emerald-50 to-teal-50 rounded-xl">
                                <p class="text-sm text-gray-600">Calories per serving</p>
                                <p class="text-4xl font-bold text-emerald-600">${ingredients.length * 100}</p>
                                <p class="text-xs text-gray-500 mt-1">Total: ${ingredients.length * 100 * 4} cal</p>
                            </div>

                            <!-- Nutrition bars would go here -->
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.elements.mealDetailsSection.innerHTML = detailsHTML;
        
       
        this.showSection('meal-details');
    }


    
    createFoodLogItem(item) {
        const isMeal = item.type === 'meal';
        const icon = isMeal ? 'fa-utensils' : 'fa-barcode';
        const color = isMeal ? 'emerald' : 'blue';
        
        return `
            <div class="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-200 hover:border-${color}-300 transition-colors" data-id="${item.id}">
                <div class="w-10 h-10 rounded-xl bg-${color}-100 flex items-center justify-center">
                    <i class="fa-solid ${icon} text-${color}-600"></i>
                </div>
                <div class="flex-1">
                    <p class="font-medium text-gray-900">${item.name}</p>
                    <div class="flex items-center gap-4 text-xs text-gray-500 mt-1">
                        <span><i class="fa-solid fa-fire mr-1"></i>${item.calories || 0} cal</span>
                        <span><i class="fa-solid fa-dumbbell mr-1"></i>${item.protein || 0}g protein</span>
                        <span><i class="fa-solid fa-bread-slice mr-1"></i>${item.carbs || 0}g carbs</span>
                        <span><i class="fa-solid fa-oil-can mr-1"></i>${item.fat || 0}g fat</span>
                    </div>
                </div>
                <button class="remove-log-item text-red-500 hover:text-red-600" data-id="${item.id}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
    }

    renderFoodLog(items) {
        if (!items || items.length === 0) {
            this.showEmptyState(this.elements.loggedItemsList, 'No meals logged today', 'Add meals from the Meals page or scan products');
            return;
        }

        const itemsHTML = items.map(item => this.createFoodLogItem(item)).join('');
        this.elements.loggedItemsList.innerHTML = itemsHTML;
    }

    updateProgressBars(totals, goals) {
        const updateBar = (type, value, goal) => {
            const percentage = Math.min((value / goal) * 100, 100);
            const bar = document.querySelector(`[data-progress="${type}"]`);
            const text = document.querySelector(`[data-progress-text="${type}"]`);
            
            if (bar) {
                bar.style.width = `${percentage}%`;
            }
            if (text) {
                text.textContent = `${value} / ${goal} ${type === 'calories' ? 'kcal' : 'g'}`;
            }
        };

        updateBar('calories', totals.calories, goals.calories);
        updateBar('protein', totals.protein, goals.protein);
        updateBar('carbs', totals.carbs, goals.carbs);
        updateBar('fat', totals.fat, goals.fat);
    }

  
    
    showSection(sectionId) {
      
        const sections = [
            this.elements.allRecipesSection,
            this.elements.mealCategoriesSection,
            this.elements.searchFiltersSection,
            this.elements.mealDetailsSection,
            this.elements.productsSection,
            this.elements.foodlogSection
        ];
        
        sections.forEach(section => {
            if (section) section.style.display = 'none';
        });

       
        let sectionToShow;
        switch(sectionId) {
            case 'meals':
                sectionToShow = [
                    this.elements.searchFiltersSection,
                    this.elements.mealCategoriesSection,
                    this.elements.allRecipesSection
                ];
                break;
            case 'meal-details':
                sectionToShow = [this.elements.mealDetailsSection];
                break;
            case 'products':
                sectionToShow = [this.elements.productsSection];
                break;
            case 'foodlog':
                sectionToShow = [this.elements.foodlogSection];
                break;
        }

        if (sectionToShow) {
            sectionToShow.forEach(section => {
                if (section) section.style.display = '';
            });
        }
    }
    
    updateRecipesCount(count) {
        if (this.elements.recipesCount) {
            this.elements.recipesCount.textContent = `Showing ${count} recipes`;
        }
    }

    updateProductsCount(count) {
        const productsCount = document.getElementById('products-count');
        if (productsCount) {
            productsCount.textContent = count > 0 ? 
                `Showing ${count} products` : 
                'Search for products to see results';
        }
    }
}