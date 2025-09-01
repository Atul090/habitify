document.addEventListener('DOMContentLoaded', function () {
    const habitsList = document.getElementById('habitsList');
    const habitInput = document.getElementById('habitInput');
    const categorySelect = document.getElementById('categorySelect');
    const addHabitBtn = document.getElementById('addHabitBtn');
    const emptyState = document.getElementById('emptyState');
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    let habits = [];
    let currentFilter = 'all';

    // Category emojis and display names
    const categoryConfig = {
        health: { emoji: '🏃‍♂️', name: 'Health' },
        productivity: { emoji: '💼', name: 'Productivity' },
        learning: { emoji: '📚', name: 'Learning' },
        personal: { emoji: '🌱', name: 'Personal' },
        social: { emoji: '👥', name: 'Social' }
    };

    // Load habits from localStorage
    function loadHabits() {
        const savedHabits = localStorage.getItem('habits');
        if (savedHabits) {
            habits = JSON.parse(savedHabits);
            // Reset daily completion status if it's a new day
            const today = new Date().toDateString();
            const lastUpdate = localStorage.getItem('lastUpdate');
            
            if (lastUpdate !== today) {
                habits.forEach(habit => {
                    habit.completed = false;
                    if (!habit.streak) habit.streak = 0;
                    if (!habit.totalCompletions) habit.totalCompletions = 0;
                });
                localStorage.setItem('lastUpdate', today);
                saveHabits();
            }
        }
    }

    // Save habits to localStorage
    function saveHabits() {
        localStorage.setItem('habits', JSON.stringify(habits));
    }

    function updateStats() {
        document.getElementById('totalHabits').innerText = habits.length;
        const completedToday = habits.filter(habit => habit.completed).length;
        document.getElementById('todayCompleted').innerText = completedToday;
        const completionRate = habits.length ? (completedToday / habits.length) * 100 : 0;
        document.getElementById('completionRate').innerText = `${completionRate.toFixed(0)}%`;
    }

    function getFilteredHabits() {
        if (currentFilter === 'all') {
            return habits;
        }
        return habits.filter(habit => habit.category === currentFilter);
    }

    function updateHabitsList() {
        habitsList.innerHTML = '';
        const filteredHabits = getFilteredHabits();
        
        filteredHabits.forEach(habit => {
            const habitItem = document.createElement('div');
            habitItem.className = `habit-item ${habit.completed ? 'completed' : ''}`;
            habitItem.setAttribute('data-category', habit.category);

            const habitContent = document.createElement('div');
            habitContent.className = 'habit-content';

            const habitName = document.createElement('span');
            habitName.className = 'habit-name';
            habitName.innerText = habit.name;

            const habitCategory = document.createElement('span');
            habitCategory.className = 'habit-category';
            habitCategory.setAttribute('data-category', habit.category);
            const config = categoryConfig[habit.category];
            habitCategory.innerText = `${config.emoji} ${config.name}`;

            const habitActions = document.createElement('div');
            habitActions.className = 'habit-actions';

            // Add streak display
            if (habit.streak && habit.streak > 0) {
                const streakBadge = document.createElement('span');
                streakBadge.className = 'habit-streak';
                streakBadge.innerText = `🔥 ${habit.streak}`;
                habitActions.appendChild(streakBadge);
            }

            const completeBtn = document.createElement('button');
            completeBtn.className = `complete-btn ${habit.completed ? 'completed' : ''}`;
            completeBtn.innerHTML = habit.completed ? '<i class="fas fa-check"></i> Done' : '<i class="fas fa-circle"></i> Mark Done';

            completeBtn.addEventListener('click', () => {
                const wasCompleted = habit.completed;
                habit.completed = !habit.completed;
                
                // Update streak and total completions
                if (!habit.streak) habit.streak = 0;
                if (!habit.totalCompletions) habit.totalCompletions = 0;
                
                if (habit.completed && !wasCompleted) {
                    habit.streak += 1;
                    habit.totalCompletions += 1;
                } else if (!habit.completed && wasCompleted) {
                    habit.streak = Math.max(0, habit.streak - 1);
                    habit.totalCompletions = Math.max(0, habit.totalCompletions - 1);
                }
                
                saveHabits();
                updateHabitsList();
                updateStats();
            });

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
            deleteBtn.title = 'Delete habit';

            deleteBtn.addEventListener('click', () => {
                if (confirm(`Are you sure you want to delete "${habit.name}"?`)) {
                    habits = habits.filter(h => h !== habit);
                    saveHabits();
                    updateHabitsList();
                    updateStats();
                }
            });

            habitContent.appendChild(habitName);
            habitContent.appendChild(habitCategory);
            habitActions.appendChild(completeBtn);
            habitActions.appendChild(deleteBtn);
            habitItem.appendChild(habitContent);
            habitItem.appendChild(habitActions);
            habitsList.appendChild(habitItem);
        });

        emptyState.style.display = filteredHabits.length ? 'none' : 'block';
        
        // Update empty state message based on filter
        if (filteredHabits.length === 0 && habits.length > 0) {
            const emptyTitle = emptyState.querySelector('h3');
            const emptyText = emptyState.querySelector('p');
            emptyTitle.textContent = `No ${currentFilter} habits yet!`;
            emptyText.textContent = `Add some ${currentFilter} habits to get started.`;
        } else if (habits.length === 0) {
            const emptyTitle = emptyState.querySelector('h3');
            const emptyText = emptyState.querySelector('p');
            emptyTitle.textContent = 'No habits yet!';
            emptyText.textContent = 'Start building better habits by adding your first one above.';
        }
    }

    function addHabit() {
        const habitName = habitInput.value.trim();
        const habitCategory = categorySelect.value;

        if (habitName) {
            // Check for duplicate habits
            const duplicate = habits.find(h => h.name.toLowerCase() === habitName.toLowerCase());
            if (duplicate) {
                alert('This habit already exists!');
                return;
            }

            const newHabit = {
                id: Date.now(),
                name: habitName,
                category: habitCategory,
                completed: false,
                streak: 0,
                totalCompletions: 0,
                createdAt: new Date().toISOString()
            };
            
            habits.push(newHabit);
            habitInput.value = '';
            saveHabits();
            updateHabitsList();
            updateStats();
            
            // Add animation class
            setTimeout(() => {
                const newHabitElement = habitsList.lastElementChild;
                if (newHabitElement) {
                    newHabitElement.classList.add('new');
                }
            }, 50);
        } else {
            habitInput.focus();
        }
    }

    // Event listeners
    addHabitBtn.addEventListener('click', addHabit);
    
    habitInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addHabit();
        }
    });

    // Filter functionality
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            currentFilter = button.getAttribute('data-filter');
            updateHabitsList();
        });
    });

    // Initialize the app
    loadHabits();
    updateStats();
    updateHabitsList();

    // Daily reset check (runs every minute)
    setInterval(() => {
        const today = new Date().toDateString();
        const lastUpdate = localStorage.getItem('lastUpdate');
        
        if (lastUpdate && lastUpdate !== today) {
            loadHabits();
            updateHabitsList();
            updateStats();
        }
    }, 60000);
});

