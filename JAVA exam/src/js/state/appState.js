// src/js/state/appState.js

export class AppState {
    constructor() {
        this.currentPage = 'meals'; 
        this.currentCategory = null;
        this.currentMealId = null;
        this.searchQuery = '';
        this.isLoading = true;
        
        
        this.foodLog = this.loadFoodLog();
        this.dailyGoals = {
            calories: 2000,
            protein: 50,
            carbs: 250,
            fat: 65
        };
    }

    
    loadFoodLog() {
        const stored = localStorage.getItem('nutriplan_foodlog');
        return stored ? JSON.parse(stored) : {};
    }

    saveFoodLog() {
        localStorage.setItem('nutriplan_foodlog', JSON.stringify(this.foodLog));
    }

    addToFoodLog(item) {
        const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
        
        if (!this.foodLog[today]) {
            this.foodLog[today] = [];
        }
        
        this.foodLog[today].push({
            ...item,
            id: Date.now(),
            timestamp: new Date().toISOString()
        });
        
        this.saveFoodLog();
        return this.foodLog[today];
    }

    removeFromFoodLog(date, id) {
        if (this.foodLog[date]) {
            this.foodLog[date] = this.foodLog[date].filter(item => item.id !== id);
            this.saveFoodLog();
        }
    }

    clearDayFoodLog(date) {
        this.foodLog[date] = [];
        this.saveFoodLog();
    }

    getTodayFoodLog() {
        const today = new Date().toISOString().split('T')[0];
        return this.foodLog[today] || [];
    }

    getTodayTotals() {
        const todayLog = this.getTodayFoodLog();
        return todayLog.reduce((totals, item) => {
            totals.calories += item.calories || 0;
            totals.protein += item.protein || 0;
            totals.carbs += item.carbs || 0;
            totals.fat += item.fat || 0;
            return totals;
        }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
    }

    
    setCurrentPage(page) {
        this.currentPage = page;
        this.updateURL();
        return page;
    }

    updateURL() {
        const url = new URL(window.location);
        url.searchParams.set('page', this.currentPage);
        
        if (this.currentMealId) {
            url.searchParams.set('meal', this.currentMealId);
        } else {
            url.searchParams.delete('meal');
        }
        
        if (this.currentCategory) {
            url.searchParams.set('category', this.currentCategory);
        } else {
            url.searchParams.delete('category');
        }
        
        window.history.pushState({}, '', url);
    }

    
    initFromURL() {
        const params = new URLSearchParams(window.location.search);
        const page = params.get('page') || 'meals';
        const mealId = params.get('meal');
        const category = params.get('category');
        
        this.currentPage = page;
        if (mealId) this.currentMealId = mealId;
        if (category) this.currentCategory = category;
    }
}