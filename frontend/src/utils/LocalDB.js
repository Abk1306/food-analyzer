// LocalDB.js - Local Storage Database Management
// This utility replaces the backend for a frontend-only experience.

const DB_KEYS = {
  USERS: 'fitness_hub_users',
  DIET: 'fitness_hub_diet',
  WATER: 'fitness_hub_water',
  ACTIVITIES: 'fitness_hub_activities',
  CURRENT_USER: 'fitness_hub_current_user',
  SAVED_CREDS: 'fitness_hub_saved_creds'
};

const getFromStore = (key) => JSON.parse(localStorage.getItem(key)) || [];
const saveToStore = (key, data) => localStorage.setItem(key, JSON.stringify(data));

export const LocalDB = {
  // --- AUTH ---
  register: (userData) => {
    const users = getFromStore(DB_KEYS.USERS);
    if (users.find(u => u.email === userData.email)) {
      throw new Error("User already exists!");
    }
    const newUser = { 
      ...userData, 
      id: Date.now().toString(), 
      role: userData.role || 'user' 
    };
    users.push(newUser);
    saveToStore(DB_KEYS.USERS, users);
    return newUser;
  },

  login: (email, password) => {
    const users = getFromStore(DB_KEYS.USERS);
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) throw new Error("Invalid credentials!");
    return { ...user };
  },

  updateUser: (id, updatedData) => {
    const users = getFromStore(DB_KEYS.USERS);
    const index = users.findIndex(u => u.id === id);
    if (index === -1) throw new Error("User not found!");
    users[index] = { ...users[index], ...updatedData };
    saveToStore(DB_KEYS.USERS, users);
    return users[index];
  },

  getAllUsers: () => getFromStore(DB_KEYS.USERS),

  // --- DIET ---
  addDiet: (userId, dietData) => {
    const diet = getFromStore(DB_KEYS.DIET);
    const newEntry = { 
      ...dietData, 
      user_id: userId, 
      id: Date.now().toString(),
      date: dietData.date || new Date().toISOString().split('T')[0]
    };
    diet.push(newEntry);
    saveToStore(DB_KEYS.DIET, diet);
    return newEntry;
  },

  getDietByDate: (userId, date) => {
    const diet = getFromStore(DB_KEYS.DIET);
    return diet.filter(d => d.user_id === userId && d.date === date);
  },

  getDietTrends: (userId, startDate) => {
    const diet = getFromStore(DB_KEYS.DIET);
    return diet.filter(d => d.user_id === userId && d.date >= startDate);
  },

  // --- WATER ---
  addWater: (userId, amount, date) => {
    const water = getFromStore(DB_KEYS.WATER);
    const newEntry = { 
      user_id: userId, 
      amount: parseFloat(amount), 
      date: date || new Date().toISOString().split('T')[0],
      id: Date.now().toString()
    };
    water.push(newEntry);
    saveToStore(DB_KEYS.WATER, water);
    return newEntry;
  },

  getWaterByDate: (userId, date) => {
    const water = getFromStore(DB_KEYS.WATER);
    const docs = water.filter(w => w.user_id === userId && w.date === date);
    return docs.reduce((sum, d) => sum + d.amount, 0);
  },

  getWaterTrends: (userId, startDate) => {
    const water = getFromStore(DB_KEYS.WATER);
    return water.filter(w => w.user_id === userId && w.date >= startDate);
  },

  // --- ADMIN STATS ---
  getPlatformStats: () => {
    const users = getFromStore(DB_KEYS.USERS).filter(u => u.role === 'user');
    const diet = getFromStore(DB_KEYS.DIET);
    const water = getFromStore(DB_KEYS.WATER);
    const today = new Date().toISOString().split('T')[0];
    const activeToday = new Set(diet.filter(d => d.date === today).map(d => d.user_id));

    return {
      totalUsers: users.length,
      totalMeals: diet.length,
      totalWater: water.reduce((sum, d) => sum + d.amount, 0),
      activeToday: activeToday.size
    };
  },

  getUsersWithStats: () => {
    const users = getFromStore(DB_KEYS.USERS);
    const diet = getFromStore(DB_KEYS.DIET);
    const water = getFromStore(DB_KEYS.WATER);

    return users.map(u => ({
      ...u,
      meal_count: diet.filter(d => d.user_id === u.id).length,
      total_water: water.filter(w => w.user_id === u.id).reduce((sum, d) => sum + d.amount, 0)
    }));
  },

  // --- USER MANAGEMENT (ADMIN) ---
  deleteUser: (userId) => {
    const users = getFromStore(DB_KEYS.USERS);
    const diet = getFromStore(DB_KEYS.DIET);
    const water = getFromStore(DB_KEYS.WATER);

    // Remove user
    const updatedUsers = users.filter(u => u.id !== userId);
    saveToStore(DB_KEYS.USERS, updatedUsers);

    // Remove user's diet logs
    const updatedDiet = diet.filter(d => d.user_id !== userId);
    saveToStore(DB_KEYS.DIET, updatedDiet);

    // Remove user's water logs
    const updatedWater = water.filter(w => w.user_id !== userId);
    saveToStore(DB_KEYS.WATER, updatedWater);

    return true;
  },

  getUserActivities: (userId) => {
    const diet = getFromStore(DB_KEYS.DIET);
    const water = getFromStore(DB_KEYS.WATER);

    const dietActivities = diet.filter(d => d.user_id === userId).map(d => ({
      ...d,
      type: 'meal',
      timestamp: new Date(d.date).getTime()
    }));

    const waterActivities = water.filter(w => w.user_id === userId).map(w => ({
      ...w,
      type: 'water',
      timestamp: new Date(w.date).getTime()
    }));

    return [...dietActivities, ...waterActivities].sort((a, b) => b.timestamp - a.timestamp);
  },

  deleteUserActivity: (userId, activityId, activityType) => {
    if (activityType === 'meal') {
      const diet = getFromStore(DB_KEYS.DIET);
      const updatedDiet = diet.filter(d => d.id !== activityId);
      saveToStore(DB_KEYS.DIET, updatedDiet);
    } else if (activityType === 'water') {
      const water = getFromStore(DB_KEYS.WATER);
      const updatedWater = water.filter(w => w.id !== activityId);
      saveToStore(DB_KEYS.WATER, updatedWater);
    }
    return true;
  },

  // --- ACTIVITY TRACKING ---
  getLastActivityDate: (userId) => {
    const diet = getFromStore(DB_KEYS.DIET);
    const water = getFromStore(DB_KEYS.WATER);

    const dietDates = diet.filter(d => d.user_id === userId).map(d => new Date(d.date).getTime());
    const waterDates = water.filter(w => w.user_id === userId).map(w => new Date(w.date).getTime());

    const allDates = [...dietDates, ...waterDates];
    return allDates.length > 0 ? new Date(Math.max(...allDates)) : null;
  },

  getInactiveUsers: (daysInactive = 7) => {
    const users = getFromStore(DB_KEYS.USERS).filter(u => u.role === 'user');
    const diet = getFromStore(DB_KEYS.DIET);
    const water = getFromStore(DB_KEYS.WATER);

    const now = new Date().getTime();
    const inactiveDaysMs = daysInactive * 24 * 60 * 60 * 1000;

    return users.map(u => {
      const dietDates = diet.filter(d => d.user_id === u.id).map(d => new Date(d.date).getTime());
      const waterDates = water.filter(w => w.user_id === u.id).map(w => new Date(w.date).getTime());

      const lastActivityTime = Math.max(...[...dietDates, ...waterDates, 0]);
      const isInactive = (now - lastActivityTime) > inactiveDaysMs;

      return {
        ...u,
        lastActivityDate: lastActivityTime > 0 ? new Date(lastActivityTime) : null,
        daysInactive: Math.floor((now - lastActivityTime) / (24 * 60 * 60 * 1000)),
        isInactive
      };
    }).filter(u => u.isInactive);
  },

  getActiveUsers: (daysActive = 7) => {
    const users = getFromStore(DB_KEYS.USERS).filter(u => u.role === 'user');
    const diet = getFromStore(DB_KEYS.DIET);
    const water = getFromStore(DB_KEYS.WATER);

    const now = new Date().getTime();
    const activeDaysMs = daysActive * 24 * 60 * 60 * 1000;

    return users.map(u => {
      const dietDates = diet.filter(d => d.user_id === u.id).map(d => new Date(d.date).getTime());
      const waterDates = water.filter(w => w.user_id === u.id).map(w => new Date(w.date).getTime());

      const lastActivityTime = Math.max(...[...dietDates, ...waterDates, 0]);
      const isActive = (now - lastActivityTime) <= activeDaysMs;

      return {
        ...u,
        lastActivityDate: lastActivityTime > 0 ? new Date(lastActivityTime) : null,
        daysInactive: Math.floor((now - lastActivityTime) / (24 * 60 * 60 * 1000)),
        isActive
      };
    }).filter(u => u.isActive || lastActivityTime === 0);
  },

  // --- ANALYTICS ---
  getUserAnalytics: () => {
    const users = getFromStore(DB_KEYS.USERS).filter(u => u.role === 'user');
    const diet = getFromStore(DB_KEYS.DIET);
    const water = getFromStore(DB_KEYS.WATER);

    // Get last 7 days data
    const last7Days = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      // Count users created today (estimate based on all users, we'll use registration pattern)
      const usersActive = new Set();
      const usersWithActivity = new Set();

      diet.forEach(d => {
        if (d.date === dateStr) usersWithActivity.add(d.user_id);
      });

      water.forEach(w => {
        if (w.date === dateStr) usersWithActivity.add(w.user_id);
      });

      last7Days.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        fullDate: dateStr,
        activeUsers: usersWithActivity.size,
        totalMeals: diet.filter(d => d.date === dateStr).length,
        totalWater: water.filter(w => w.date === dateStr).reduce((sum, w) => sum + w.amount, 0)
      });
    }

    const now2 = new Date().getTime();
    const activeUsers = users.filter(u => {
      const dietDates = diet.filter(d => d.user_id === u.id).map(d => new Date(d.date).getTime());
      const waterDates = water.filter(w => w.user_id === u.id).map(w => new Date(w.date).getTime());
      const lastActivityTime = Math.max(...[...dietDates, ...waterDates, 0]);
      return (now2 - lastActivityTime) <= 7 * 24 * 60 * 60 * 1000;
    });

    const inactiveUsers = users.filter(u => {
      const dietDates = diet.filter(d => d.user_id === u.id).map(d => new Date(d.date).getTime());
      const waterDates = water.filter(w => w.user_id === u.id).map(w => new Date(w.date).getTime());
      const lastActivityTime = Math.max(...[...dietDates, ...waterDates, 0]);
      return lastActivityTime === 0 || (now2 - lastActivityTime) > 7 * 24 * 60 * 60 * 1000;
    });

    return {
      last7Days,
      activeUsers: activeUsers.length,
      inactiveUsers: inactiveUsers.length,
      totalUsers: users.length,
      engagement: users.length > 0 ? Math.round((activeUsers.length / users.length) * 100) : 0
    };
  },

  getUserGrowthAnalytics: () => {
    const users = getFromStore(DB_KEYS.USERS).filter(u => u.role === 'user');
    
    // Group users by week
    const weeks = {};
    const now = new Date();

    for (let i = 3; i >= 0; i--) {
      const weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - (weekStart.getDay() + 7 * i));
      const weekStr = weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      weeks[weekStr] = 0;
    }

    // Count users (estimate - show distribution)
    const weekKeys = Object.keys(weeks);
    const usersPerWeek = Math.ceil(users.length / weekKeys.length);
    
    weekKeys.forEach((week, index) => {
      weeks[week] = Math.min(usersPerWeek * (index + 1), users.length);
    });

    return Object.entries(weeks).map(([week, count]) => ({
      week,
      registered: count,
      active: Math.round(count * 0.7),
      inactive: count - Math.round(count * 0.7)
    }));
  }
};
