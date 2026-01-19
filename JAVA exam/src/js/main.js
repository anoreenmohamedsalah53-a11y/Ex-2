// src/js/main.js


import { AppState } from './state/appState.js';
import { MealDBAPI } from './api/mealdb.js';
import { UIComponents } from './ui/components.js';
import { OpenFoodFactsAPI } from './api/openfoodfacts.js'; 

class NutriPlanApp {
    constructor() {
        this.state = new AppState();
        this.api = new MealDBAPI();
        this.offApi = new OpenFoodFactsAPI(); 
        this.ui = new UIComponents();
        
        this.initializeApp();
    }

    async initializeApp() {
        try {
            // Initialize from URL
            this.state.initFromURL();
            
            // Set up event listeners
            this.setupEventListeners();
            
            // Load initial data based on current page
            await this.loadPageData();
            
            // Hide loading overlay
            setTimeout(() => {
                this.ui.hideLoading();
            }, 500);
            
        } catch (error) {
            console.error('Failed to initialize app:', error);
            this.ui.hideLoading();
            alert('Failed to load application. Please refresh the page.');
        }
    }

    setupEventListeners() {
        // Navigation links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.textContent.trim();
                this.handleNavigation(page);
            });
        });

        // Search input
        if (this.ui.elements.searchInput) {
            let searchTimeout;
            this.ui.elements.searchInput.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    this.handleSearch(e.target.value);
                }, 500);
            });
        }

        // Back to meals button (will be added dynamically)
        document.addEventListener('click', (e) => {
            if (e.target.closest('#back-to-meals-btn')) {
                this.showMealsPage();
            }
            
            if (e.target.closest('#log-meal-btn')) {
                const mealId = e.target.closest('#log-meal-btn').dataset.mealId;
                this.logMeal(mealId);
            }
            
            // Recipe card clicks
            if (e.target.closest('.recipe-card')) {
                const mealId = e.target.closest('.recipe-card').dataset.mealId;
                this.showMealDetails(mealId);
            }
            
            // Category card clicks
            if (e.target.closest('.category-card')) {
                const category = e.target.closest('.category-card').dataset.category;
                this.filterByCategory(category);
            }
            
            // Remove food log item
            if (e.target.closest('.remove-log-item')) {
                const id = parseInt(e.target.closest('.remove-log-item').dataset.id);
                this.removeFoodLogItem(id);
            }
            
            // Clear food log
            if (e.target.closest('#clear-foodlog')) {
                this.clearFoodLog();
            }
            
            // Add product to food log
            if (e.target.closest('.add-product-to-log')) {
                e.preventDefault();
                const productCard = e.target.closest('.product-card');
                if (productCard) {
                    const barcode = productCard.dataset.barcode;
                    if (barcode) {
                        this.addProductToLog(barcode);
                    }
                }
            }
        });

        // Browser back/forward buttons
        window.addEventListener('popstate', () => {
            this.state.initFromURL();
            this.loadPageData();
        });
    }

    async loadPageData() {
        switch (this.state.currentPage) {
            case 'meals':
                await this.showMealsPage();
                break;
            case 'products':
                this.showProductsPage();
                break;
            case 'foodlog':
                this.showFoodLogPage();
                break;
        }
    }

    async showMealsPage() {
        this.ui.showSection('meals');
        this.state.setCurrentPage('meals');
        
        // Show loading
        this.ui.showLoadingSpinner(this.ui.elements.recipesGrid);
        this.ui.showLoadingSpinner(this.ui.elements.categoriesGrid);
        
        try {
            // Load categories
            const categories = await this.api.getCategories();
            
            
            const excludedCategories = ['Breakfast', 'Goat', 'Miscellaneous'];
            const filteredCategories = categories.filter(category => 
                !excludedCategories.includes(category.strCategory)
            );
            
            
            this.ui.renderCategories(filteredCategories, this.ui.elements.categoriesGrid);
            
            
            let meals;
            if (this.state.currentCategory) {
                meals = await this.api.getMealsByCategory(this.state.currentCategory);
            } else {
                meals = await this.api.getRandomMeals(25);
            }
            
            this.ui.renderRecipes(meals, this.ui.elements.recipesGrid);
            this.ui.updateRecipesCount(meals.length);
            
        } catch (error) {
            console.error('Error loading meals page:', error);
            this.ui.showEmptyState(this.ui.elements.recipesGrid, 'Failed to load recipes', 'Please try again later');
        }
    }

    async showMealDetails(mealId) {
        this.state.currentMealId = mealId;
        this.state.updateURL();
        
        this.ui.showLoadingSpinner(this.ui.elements.mealDetailsSection);
        
        try {
            const meal = await this.api.getMealById(mealId);
            if (meal) {
                this.ui.renderMealDetails(meal);
            } else {
                this.ui.showEmptyState(this.ui.elements.mealDetailsSection, 'Meal not found');
            }
        } catch (error) {
            console.error('Error loading meal details:', error);
            this.ui.showEmptyState(this.ui.elements.mealDetailsSection, 'Failed to load meal details');
        }
    }

    async handleSearch(query) {
        if (!query.trim()) {
            // If search is empty, show random meals
            this.state.currentCategory = null;
            await this.showMealsPage();
            return;
        }
        
        this.ui.showLoadingSpinner(this.ui.elements.recipesGrid);
        
        try {
            const meals = await this.api.searchMeals(query);
            this.ui.renderRecipes(meals, this.ui.elements.recipesGrid);
            this.ui.updateRecipesCount(meals.length);
        } catch (error) {
            console.error('Error searching:', error);
            this.ui.showEmptyState(this.ui.elements.recipesGrid, 'Search failed', 'Please try again');
        }
    }

    async filterByCategory(category) {
        this.state.currentCategory = category;
        this.state.updateURL();
        
        this.ui.showLoadingSpinner(this.ui.elements.recipesGrid);
        
        try {
            const meals = await this.api.getMealsByCategory(category);
            this.ui.renderRecipes(meals, this.ui.elements.recipesGrid);
            this.ui.updateRecipesCount(meals.length);
        } catch (error) {
            console.error('Error filtering by category:', error);
            this.ui.showEmptyState(this.ui.elements.recipesGrid, 'Failed to load category', 'Please try again');
        }
    }

    async logMeal(mealId) {
        try {
            const meal = await this.api.getMealById(mealId);
            if (!meal) {
                alert('Failed to load meal details');
                return;
            }
            
            const nutrition = this.api.estimateNutrition(meal);
            
            const logItem = {
                type: 'meal',
                mealId: meal.idMeal,
                name: meal.strMeal,
                ...nutrition,
                timestamp: new Date().toISOString()
            };
            
            this.state.addToFoodLog(logItem);
            
           
            Swal.fire({
                icon: 'success',
                title: 'Meal Logged!',
                text: `${meal.strMeal} has been added to your food log`,
                timer: 2000,
                showConfirmButton: false
            });
            

            if (this.state.currentPage === 'foodlog') {
                this.showFoodLogPage();
            }
            
        } catch (error) {
            console.error('Error logging meal:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to log meal. Please try again.'
            });
        }
    }

    showFoodLogPage() {
        this.ui.showSection('foodlog');
        this.state.setCurrentPage('foodlog');
        
        // Update date
        const dateElement = document.getElementById('foodlog-date');
        if (dateElement) {
            const today = new Date();
            const options = { weekday: 'long', month: 'short', day: 'numeric' };
            dateElement.textContent = today.toLocaleDateString('en-US', options);
        }
        
        // Show/hide clear button
        const clearButton = document.getElementById('clear-foodlog');
        const todayLog = this.state.getTodayFoodLog();
        
        if (clearButton) {
            clearButton.style.display = todayLog.length > 0 ? 'block' : 'none';
        }
        
        // Render food log items
        this.ui.renderFoodLog(todayLog);
        
        // Update progress bars
        const totals = this.state.getTodayTotals();
        this.ui.updateProgressBars(totals, this.state.dailyGoals);
    }

    removeFoodLogItem(id) {
        const today = new Date().toISOString().split('T')[0];
        this.state.removeFromFoodLog(today, id);
        this.showFoodLogPage();
    }

    clearFoodLog() {
        Swal.fire({
            title: 'Clear Food Log?',
            text: 'This will remove all items logged today.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, clear it!'
        }).then((result) => {
            if (result.isConfirmed) {
                const today = new Date().toISOString().split('T')[0];
                this.state.clearDayFoodLog(today);
                this.showFoodLogPage();
                
                Swal.fire(
                    'Cleared!',
                    'Your food log has been cleared.',
                    'success'
                );
            }
        });
    }

    // =========== PRODUCT SCANNER FUNCTIONS ===========
    
    showProductsPage() {
        this.ui.showSection('products');
        this.state.setCurrentPage('products');
        

        setTimeout(() => {
            this.setupProductScannerListeners();
        }, 100);
    }

    setupProductScannerListeners() {
        
        const searchBtn = document.getElementById('search-product-btn');
        const searchInput = document.getElementById('product-search-input');
        
        if (searchBtn && searchInput) {
            
            searchBtn.addEventListener('click', () => {
                const query = searchInput.value.trim();
                if (query) {
                    this.searchProducts(query);
                } else {
                    Swal.fire({
                        icon: 'warning',
                        title: 'Enter Search Term',
                        text: 'Please enter a product name to search'
                    });
                }
            });
            
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const query = searchInput.value.trim();
                    if (query) {
                        this.searchProducts(query);
                    }
                }
            });
        }
        
       
        const barcodeBtn = document.getElementById('lookup-barcode-btn');
        const barcodeInput = document.getElementById('barcode-input');
        
        if (barcodeBtn && barcodeInput) {
            barcodeBtn.addEventListener('click', () => {
                const barcode = barcodeInput.value.trim();
                if (barcode) {
                    this.searchByBarcode(barcode);
                } else {
                    Swal.fire({
                        icon: 'warning',
                        title: 'Enter Barcode',
                        text: 'Please enter a barcode number'
                    });
                }
            });
            
            barcodeInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const barcode = barcodeInput.value.trim();
                    if (barcode) {
                        this.searchByBarcode(barcode);
                    }
                }
            });
        }
        
        // فلترة حسب ال Nutri-Score
        document.querySelectorAll('.nutri-score-filter').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const grade = e.target.dataset.grade;
                this.filterProductsByNutriScore(grade);
            });
        });
        
        // فلترة حسب الفئة
        document.querySelectorAll('.product-category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const category = e.target.textContent.trim();
                this.filterProductsByCategory(category);
            });
        });
    }

    async searchProducts(query) {
        try {
            
            const productsGrid = document.getElementById('products-grid');
            if (productsGrid) {
                productsGrid.innerHTML = `
                    <div class="col-span-full flex items-center justify-center py-12">
                        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
                        <span class="ml-3 text-gray-600">Searching for "${query}"...</span>
                    </div>
                `;
            }
            
            const products = await this.offApi.searchProducts(query);
            this.displayProducts(products);
            
            // تحديث عدد المنتجات
            const countElement = document.getElementById('products-count');
            if (countElement) {
                countElement.textContent = products.length > 0 ? 
                    `Showing ${products.length} products` : 
                    'No products found';
            }
            
        } catch (error) {
            console.error('Error searching products:', error);
            this.showProductsError('Failed to search products. Please try again.');
        }
    }

    async searchByBarcode(barcode) {
        try {
            
            const productsGrid = document.getElementById('products-grid');
            if (productsGrid) {
                productsGrid.innerHTML = `
                    <div class="col-span-full flex items-center justify-center py-12">
                        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
                        <span class="ml-3 text-gray-600">Searching barcode ${barcode}...</span>
                    </div>
                `;
            }
            
            const product = await this.offApi.getProductByBarcode(barcode);
            
            if (product) {
                this.displayProducts([product]);
                
                
                const countElement = document.getElementById('products-count');
                if (countElement) {
                    countElement.textContent = 'Found 1 product';
                }
            } else {
                this.showProductsError('Product not found. Please check the barcode.');
            }
            
        } catch (error) {
            console.error('Error searching by barcode:', error);
            this.showProductsError('Failed to search product. Please try again.');
        }
    }

    displayProducts(products) {
        const productsGrid = document.getElementById('products-grid');
        if (!productsGrid) return;
        
        if (!products || products.length === 0) {
            productsGrid.innerHTML = `
                <div class="col-span-full text-center py-12">
                    <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 mx-auto">
                        <i class="fa-solid fa-search text-gray-400 text-2xl"></i>
                    </div>
                    <p class="text-gray-500 text-lg">No products found</p>
                    <p class="text-gray-400 text-sm mt-2">Try a different search term</p>
                </div>
            `;
            return;
        }
        
        const productsHTML = products.map(product => {
            const nutrition = this.offApi.parseNutrition(product);
            if (!nutrition) return '';
            
            const nutriscoreColor = {
                'A': 'bg-green-500',
                'B': 'bg-lime-500',
                'C': 'bg-yellow-500',
                'D': 'bg-orange-500',
                'E': 'bg-red-500',
                'N/A': 'bg-gray-400'
            }[nutrition.nutriscore] || 'bg-gray-400';
            
            return `
                <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" 
                     data-barcode="${nutrition.barcode || Date.now()}">
                    <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
                        <img
                            class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300 p-4"
                            src="${nutrition.image}"
                            alt="${nutrition.name}"
                            loading="lazy"
                            onerror="this.src='https://via.placeholder.com/200'"
                        />
                        
                        <!-- Nutri-Score Badge -->
                        ${nutrition.nutriscore !== 'N/A' ? `
                        <div class="absolute top-2 left-2 ${nutriscoreColor} text-white text-xs font-bold px-2 py-1 rounded uppercase">
                            Nutri-Score ${nutrition.nutriscore}
                        </div>
                        ` : ''}
                        
                        <!-- NOVA Badge -->
                        ${nutrition.nova > 0 ? `
                        <div class="absolute top-2 right-2 bg-lime-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center"
                             title="NOVA ${nutrition.nova}">
                            ${nutrition.nova}
                        </div>
                        ` : ''}
                    </div>
                    
                    <div class="p-4">
                        <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">
                            ${nutrition.brand}
                        </p>
                        <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                            ${nutrition.name}
                        </h3>
                        
                        <div class="flex items-center gap-3 text-xs text-gray-500 mb-3">
                            <span><i class="fa-solid fa-weight-scale mr-1"></i>${nutrition.quantity}</span>
                            <span><i class="fa-solid fa-fire mr-1"></i>${Math.round(nutrition.calories)} kcal/100g</span>
                        </div>
                        
                        <!-- Mini Nutrition -->
                        <div class="grid grid-cols-4 gap-1 text-center mb-3">
                            <div class="bg-emerald-50 rounded p-1.5">
                                <p class="text-xs font-bold text-emerald-700">${nutrition.protein.toFixed(1)}g</p>
                                <p class="text-[10px] text-gray-500">Protein</p>
                            </div>
                            <div class="bg-blue-50 rounded p-1.5">
                                <p class="text-xs font-bold text-blue-700">${nutrition.carbs.toFixed(1)}g</p>
                                <p class="text-[10px] text-gray-500">Carbs</p>
                            </div>
                            <div class="bg-purple-50 rounded p-1.5">
                                <p class="text-xs font-bold text-purple-700">${nutrition.fat.toFixed(1)}g</p>
                                <p class="text-[10px] text-gray-500">Fat</p>
                            </div>
                            <div class="bg-orange-50 rounded p-1.5">
                                <p class="text-xs font-bold text-orange-700">${nutrition.sugar.toFixed(1)}g</p>
                                <p class="text-[10px] text-gray-500">Sugar</p>
                            </div>
                        </div>
                        
                        <button class="add-product-to-log w-full px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-all">
                            <i class="fa-solid fa-plus mr-2"></i>Add to Food Log
                        </button>
                    </div>
                </div>
            `;
        }).join('');
        
        productsGrid.innerHTML = productsHTML;
    }

    showProductsError(message) {
        const productsGrid = document.getElementById('products-grid');
        if (productsGrid) {
            productsGrid.innerHTML = `
                <div class="col-span-full text-center py-12">
                    <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4 mx-auto">
                        <i class="fa-solid fa-exclamation-triangle text-red-500 text-2xl"></i>
                    </div>
                    <p class="text-gray-500 text-lg">${message}</p>
                    <p class="text-gray-400 text-sm mt-2">Please try again</p>
                </div>
            `;
        }
    }

    filterProductsByNutriScore(grade) {
        
        const buttons = document.querySelectorAll('.nutri-score-filter');
        buttons.forEach(btn => {
            btn.classList.remove('bg-emerald-600', 'text-white');
            if (btn.dataset.grade !== grade) {
                btn.classList.add('bg-gray-100', 'text-gray-700');
            }
        });
        
        const activeBtn = document.querySelector(`[data-grade="${grade}"]`);
        if (activeBtn) {
            activeBtn.classList.remove('bg-gray-100', 'text-gray-700');
            activeBtn.classList.add('bg-emerald-600', 'text-white');
        }
        
        
        if (grade) {
            Swal.fire({
                icon: 'info',
                title: 'Filter Applied',
                text: `Showing products with Nutri-Score ${grade.toUpperCase()}`,
                timer: 1500,
                showConfirmButton: false
            });
        }
    }

    filterProductsByCategory(category) {
        
        const buttons = document.querySelectorAll('.product-category-btn');
        buttons.forEach(btn => {
            btn.classList.remove('bg-gray-200');
            const bgClass = btn.className.match(/bg-(\w+)-100/);
            if (bgClass) {
                btn.classList.add(bgClass[0]);
            }
        });
        
        const activeBtn = Array.from(buttons).find(btn => 
            btn.textContent.includes(category)
        );
        
        if (activeBtn) {
            activeBtn.classList.remove('bg-emerald-100', 'bg-blue-100', 'bg-amber-100', 'bg-purple-100', 'bg-rose-100');
            activeBtn.classList.add('bg-gray-200');
        }
        
        
        Swal.fire({
            icon: 'info',
            title: 'Category Filter',
            text: `Filtering by ${category}`,
            timer: 1500,
            showConfirmButton: false
        });
    }

    async addProductToLog(barcode) {
        try {
            const product = await this.offApi.getProductByBarcode(barcode);
            if (!product) {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Failed to load product details'
                });
                return;
            }
            
            const nutrition = this.offApi.parseNutrition(product);
            
            const logItem = {
                type: 'product',
                barcode: barcode,
                name: nutrition.name,
                brand: nutrition.brand,
                calories: Math.round(nutrition.calories),
                protein: Math.round(nutrition.protein),
                carbs: Math.round(nutrition.carbs),
                fat: Math.round(nutrition.fat),
                sugar: Math.round(nutrition.sugar),
                timestamp: new Date().toISOString()
            };
            
            this.state.addToFoodLog(logItem);
            
            Swal.fire({
                icon: 'success',
                title: 'Product Added!',
                text: `${nutrition.name} has been added to your food log`,
                timer: 2000,
                showConfirmButton: false
            });
            
            
            if (this.state.currentPage === 'foodlog') {
                this.showFoodLogPage();
            }
            
        } catch (error) {
            console.error('Error adding product to log:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to add product to food log'
            });
        }
    }

    // =========== END PRODUCT SCANNER FUNCTIONS ===========

    handleNavigation(page) {
        let targetPage;
        
        switch(page) {
            case 'Meals & Recipes':
                targetPage = 'meals';
                break;
            case 'Product Scanner':
                targetPage = 'products';
                break;
            case 'Food Log':
                targetPage = 'foodlog';
                break;
            default:
                targetPage = 'meals';
        }
        
        this.state.setCurrentPage(targetPage);
        this.loadPageData();
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.nutriPlanApp = new NutriPlanApp();
});