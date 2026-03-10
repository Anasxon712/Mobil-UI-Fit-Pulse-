// =====================
    // DATA
    // =====================
    const workouts = [
      { id: 1, name: 'Yugurish', subtitle: 'Kardio', duration: 30, calories: 250, icon: 'run', color: '#22c55e' },
      { id: 2, name: 'Kuch mashqlari', subtitle: 'Tana tarbiya', duration: 45, calories: 350, icon: 'strength', color: '#f97316' },
      { id: 3, name: 'Velosiped', subtitle: 'Kardio', duration: 40, calories: 300, icon: 'bike', color: '#8b5cf6' },
      { id: 4, name: 'Plank', subtitle: 'Kor mashqlari', duration: 10, calories: 80, icon: 'plank', color: '#ec4899' },
      { id: 5, name: 'Suzish', subtitle: 'Kardio', duration: 35, calories: 320, icon: 'swim', color: '#06b6d4' },
      { id: 6, name: 'Yo\'ga', subtitle: 'Cho\'zish', duration: 50, calories: 180, icon: 'yoga', color: '#a855f7' }
    ];

    const workoutIcons = {
      run: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="17" cy="4" r="2"/><path d="M3 21l4-4 2.5.5 3-4.5"/><path d="M10 17l2 2h4l3-7"/></svg>`,
      strength: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6.5 6.5h11M6.5 17.5h11M4 10v4M20 10v4M2 9v6M22 9v6M6 7v10M18 7v10"/></svg>`,
      bike: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2"/></svg>`,
      plank: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="4" cy="10" r="2"/><path d="M6 10h14v4H6z"/></svg>`,
      swim: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 20c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M2 16c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><circle cx="8" cy="7" r="2"/><path d="M10 7h6l-2 4h-2"/></svg>`,
      yoga: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="5" r="2"/><path d="M4 20l4-4 4 4 4-4 4 4"/><path d="M12 11v4"/></svg>`
    };

    // =====================
    // STATE
    // =====================
    let userData = {
      name: '',
      goal: 2000,
      calories: 0,
      steps: 0,
      activeMinutes: 0,
      water: 0,
      completedDays: [],
      monthWorkouts: 0,
      monthCalories: 0,
      monthMinutes: 0,
      longestWorkout: 0,
      maxCalories: 0,
      maxWater: 0,
      streak: 0,
      lastActiveDate: null
    };

    let timerInterval = null;
    let timerRunning = false;
    let currentWorkout = null;

    // =====================
    // STORAGE
    // =====================
    function saveData() {
      localStorage.setItem('fitpulse_data', JSON.stringify(userData));
    }

    function loadData() {
      const saved = localStorage.getItem('fitpulse_data');
      if (saved) {
        userData = { ...userData, ...JSON.parse(saved) };
      }
      return saved !== null;
    }

    // =====================
    // WELCOME MODAL
    // =====================
    const welcomeModal = document.getElementById('welcomeModal');
    const nameInput = document.getElementById('nameInput');
    const startBtn = document.getElementById('startBtn');
    const appContainer = document.getElementById('appContainer');

    nameInput.addEventListener('input', () => {
      startBtn.disabled = nameInput.value.trim().length < 2;
    });

    startBtn.addEventListener('click', () => {
      const name = nameInput.value.trim();
      if (name.length >= 2) {
        userData.name = name;
        saveData();
        hideWelcomeModal();
      }
    });

    nameInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && nameInput.value.trim().length >= 2) {
        startBtn.click();
      }
    });

    function showWelcomeModal() {
      welcomeModal.classList.add('active');
      setTimeout(() => nameInput.focus(), 300);
    }

    function hideWelcomeModal() {
      welcomeModal.classList.remove('active');
      appContainer.classList.add('visible');
      initApp();
    }

    // =====================
    // INITIALIZATION
    // =====================
    function init() {
      const hasData = loadData();
      
      // Check if it's a new day - reset daily stats
      const today = new Date().toDateString();
      if (userData.lastActiveDate !== today) {
        // Keep monthly stats, reset daily
        userData.calories = 0;
        userData.steps = 0;
        userData.activeMinutes = 0;
        userData.water = 0;
        userData.lastActiveDate = today;
        saveData();
      }

      if (!userData.name) {
        showWelcomeModal();
      } else {
        appContainer.classList.add('visible');
        initApp();
      }
    }

    function initApp() {
      updateUserName();
      updateStats();
      renderWeekDays();
      renderWaterGlasses();
      renderWorkouts();
      updateMonthlyStats();
      initNavigation();
      initSettings();
    }

    // =====================
    // UI UPDATES
    // =====================
    function updateUserName() {
      const name = userData.name;
      document.getElementById('userName').textContent = name;
      document.getElementById('userInitial').textContent = name.charAt(0).toUpperCase();
      document.getElementById('profileName').textContent = name;
      document.getElementById('profileInitial').textContent = name.charAt(0).toUpperCase();
      
      // Update greeting based on time
      const hour = new Date().getHours();
      let greeting = 'Xayrli kun';
      if (hour < 6) greeting = 'Xayrli tun';
      else if (hour < 12) greeting = 'Xayrli tong';
      else if (hour < 18) greeting = 'Xayrli kun';
      else greeting = 'Xayrli kech';
      
      document.querySelector('.user-greeting p').textContent = greeting + ',';
    }

    function updateStats() {
      // Calories
      const percent = Math.min(100, Math.round((userData.calories / userData.goal) * 100));
      document.getElementById('caloriesDisplay').textContent = userData.calories.toLocaleString();
      document.getElementById('currentCal').textContent = userData.calories.toLocaleString();
      document.getElementById('goalCal').textContent = userData.goal.toLocaleString();
      document.getElementById('percentDisplay').textContent = percent;
      
      // Progress bar
      const progressBar = document.getElementById('progressBar');
      const circumference = 2 * Math.PI * 70;
      const offset = circumference - (percent / 100) * circumference;
      progressBar.style.strokeDashoffset = offset;
      
      // Progress bars
      const bars = [progressBar1, progressBar2, progressBar3, progressBar4];
      const filledBars = Math.floor(percent / 25);
      bars.forEach((bar, i) => {
        bar.style.background = i < filledBars ? 'var(--accent)' : 'var(--bg-elevated)';
      });

      // Steps
      document.getElementById('stepsCount').textContent = userData.steps.toLocaleString();
      
      // Active minutes
      document.getElementById('activeMinutes').textContent = userData.activeMinutes;

      // Heart rate simulation
      const heartRate = 65 + Math.floor(Math.random() * 20);
      document.getElementById('heartRate').textContent = heartRate;

      // Water
      document.getElementById('waterCount').textContent = `${userData.water}/8 stakan`;
    }

    function renderWeekDays() {
      const container = document.getElementById('weekDays');
      const days = ['D', 'S', 'C', 'P', 'J', 'Sh', 'Y'];
      const today = new Date().getDay();
      
      container.innerHTML = days.map((day, i) => {
        const isCompleted = userData.completedDays.includes(i);
        const isToday = i === today;
        return `
          <div class="day-item ${isCompleted ? 'completed' : ''} ${isToday ? 'today' : ''}">
            <span class="day-name" style="font-size: 12px; font-weight: 500; ${isCompleted ? 'color: var(--bg)' : ''}">${day}</span>
          </div>
        `;
      }).join('');

      document.getElementById('weekProgress').textContent = userData.completedDays.length;
    }

    function renderWaterGlasses() {
      const container = document.getElementById('waterGlasses');
      let html = '';
      for (let i = 0; i < 8; i++) {
        const isFilled = i < userData.water;
        html += `
          <button class="water-glass ${isFilled ? 'filled' : ''}" data-index="${i}">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="${isFilled ? 'white' : 'none'}" stroke="${isFilled ? 'white' : 'var(--fg-muted)'}" stroke-width="2">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
            </svg>
          </button>
        `;
      }
      container.innerHTML = html;

      // Event listeners
      container.querySelectorAll('.water-glass').forEach(btn => {
        btn.addEventListener('click', () => {
          const index = parseInt(btn.dataset.index);
          userData.water = index + 1;
          if (userData.water > userData.maxWater) {
            userData.maxWater = userData.water;
          }
          saveData();
          renderWaterGlasses();
          updateStats();
        });
      });
    }

    function renderWorkouts() {
      const container = document.getElementById('workoutList');
      container.innerHTML = workouts.map((w, i) => `
        <div class="workout-card fade-in stagger-${(i % 4) + 1}" data-workout-id="${w.id}">
          <div class="workout-icon" style="background: ${w.color}20; color: ${w.color}">
            ${workoutIcons[w.icon]}
          </div>
          <div style="flex: 1;">
            <p class="font-display" style="font-weight: 600;">${w.name}</p>
            <p style="color: var(--fg-muted); font-size: 13px;">${w.subtitle}</p>
          </div>
          <div style="text-align: right;">
            <p style="font-weight: 600;">${w.duration} daq</p>
            <p style="color: var(--fg-muted); font-size: 13px;">${w.calories} kcal</p>
          </div>
        </div>
      `).join('');

      // Event listeners
      container.querySelectorAll('.workout-card').forEach(card => {
        card.addEventListener('click', () => {
          const workoutId = parseInt(card.dataset.workoutId);
          const workout = workouts.find(w => w.id === workoutId);
          openTimerModal(workout);
        });
      });
    }

    function updateMonthlyStats() {
      document.getElementById('monthWorkouts').textContent = userData.monthWorkouts;
      document.getElementById('monthCalories').textContent = userData.monthCalories.toLocaleString();
      document.getElementById('monthTime').textContent = Math.round(userData.monthMinutes / 60);
      document.getElementById('monthStreak').textContent = userData.streak;
      document.getElementById('longestWorkout').textContent = userData.longestWorkout + ' daqiqa';
      document.getElementById('maxCalories').textContent = userData.maxCalories + ' kcal';
      document.getElementById('maxWater').textContent = userData.maxWater + ' stakan';
      document.getElementById('goalDisplay').textContent = userData.goal;
    }

    // =====================
    // TIMER
    // =====================
    const timerModal = document.getElementById('timerModal');
    const timerDisplay = document.getElementById('timerDisplay');
    const timerProgressBar = document.getElementById('timerProgressBar');
    const startTimerBtn = document.getElementById('startTimerBtn');
    const cancelTimerBtn = document.getElementById('cancelTimerBtn');
    const timerModalBg = document.getElementById('timerModalBg');

    function openTimerModal(workout) {
      currentWorkout = workout;
      document.getElementById('workoutTitle').textContent = workout.name;
      document.getElementById('workoutSubtitle').textContent = `${workout.duration} daqiqa • ${workout.calories} kcal`;
      timerDisplay.textContent = formatTime(workout.duration * 60);
      startTimerBtn.textContent = 'Boshlash';
      timerRunning = false;
      timerProgressBar.style.strokeDashoffset = 0;
      timerModal.classList.add('active');
    }

    function closeTimerModal() {
      timerModal.classList.remove('active');
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }
      timerRunning = false;
    }

    startTimerBtn.addEventListener('click', () => {
      if (!timerRunning) {
        startTimer();
      } else {
        completeWorkout();
      }
    });

    cancelTimerBtn.addEventListener('click', closeTimerModal);
    timerModalBg.addEventListener('click', closeTimerModal);

    function startTimer() {
      let seconds = currentWorkout.duration * 60;
      const totalSeconds = seconds;
      const circumference = 2 * Math.PI * 130;
      
      timerRunning = true;
      startTimerBtn.textContent = 'Tugatish';
      document.getElementById('workoutSubtitle').textContent = 'Mashq davom etmoqda...';

      timerInterval = setInterval(() => {
        seconds--;
        timerDisplay.textContent = formatTime(seconds);
        
        const progress = (totalSeconds - seconds) / totalSeconds;
        timerProgressBar.style.strokeDashoffset = circumference * progress;

        if (seconds <= 0) {
          completeWorkout();
        }
      }, 1000);
    }

    function completeWorkout() {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }

      // Update stats
      userData.calories += currentWorkout.calories;
      userData.activeMinutes += currentWorkout.duration;
      userData.monthWorkouts++;
      userData.monthCalories += currentWorkout.calories;
      userData.monthMinutes += currentWorkout.duration;

      if (currentWorkout.duration > userData.longestWorkout) {
        userData.longestWorkout = currentWorkout.duration;
      }
      if (currentWorkout.calories > userData.maxCalories) {
        userData.maxCalories = currentWorkout.calories;
      }

      // Mark today as completed
      const today = new Date().getDay();
      if (!userData.completedDays.includes(today)) {
        userData.completedDays.push(today);
        userData.streak++;
      }

      saveData();
      updateStats();
      renderWeekDays();
      updateMonthlyStats();
      closeTimerModal();
    }

    function formatTime(seconds) {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    // =====================
    // NAVIGATION
    // =====================
    function initNavigation() {
      const navItems = document.querySelectorAll('.nav-item');
      const pages = document.querySelectorAll('.page');

      navItems.forEach(item => {
        item.addEventListener('click', () => {
          const targetPage = item.dataset.page;
          
          navItems.forEach(n => n.classList.remove('active'));
          item.classList.add('active');

          pages.forEach(p => {
            p.classList.toggle('active', p.id === targetPage);
          });
        });
      });
    }

    // =====================
    // SETTINGS
    // =====================
    function initSettings() {
      // Change name
      document.getElementById('changeNameBtn').addEventListener('click', () => {
        welcomeModal.classList.add('active');
        nameInput.value = userData.name;
        startBtn.disabled = false;
      });

      // Set goal
      const goalModal = document.getElementById('goalModal');
      const goalInput = document.getElementById('goalInput');
      const goalModalBg = document.getElementById('goalModalBg');

      document.getElementById('setGoalBtn').addEventListener('click', () => {
        goalInput.value = userData.goal;
        goalModal.classList.add('active');
        setTimeout(() => goalInput.focus(), 100);
      });

      document.getElementById('saveGoalBtn').addEventListener('click', () => {
        const newGoal = parseInt(goalInput.value);
        if (newGoal >= 500 && newGoal <= 5000) {
          userData.goal = newGoal;
          saveData();
          updateStats();
          updateMonthlyStats();
          goalModal.classList.remove('active');
        }
      });

      goalModalBg.addEventListener('click', () => {
        goalModal.classList.remove('active');
      });

      // Reset data
      document.getElementById('resetBtn').addEventListener('click', () => {
        if (confirm('Barcha ma\'lumotlar o\'chiriladi. Davom etishni xohlaysizmi?')) {
          localStorage.removeItem('fitpulse_data');
          location.reload();
        }
      });
    }

    // =====================
    // START
    // =====================
    document.addEventListener('DOMContentLoaded', init);