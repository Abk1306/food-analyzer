-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user'
);

-- Create activities table
CREATE TABLE IF NOT EXISTS activities (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    steps INTEGER DEFAULT 0,
    calories_burned DECIMAL DEFAULT 0,
    activity_type VARCHAR(255),
    date DATE DEFAULT CURRENT_DATE
);

-- Create diet_logs table
CREATE TABLE IF NOT EXISTS diet_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    food_name VARCHAR(255) NOT NULL,
    calories INTEGER DEFAULT 0,
    meal_type VARCHAR(100),
    date DATE DEFAULT CURRENT_DATE
);

-- Create water_intake table
CREATE TABLE IF NOT EXISTS water_intake (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    amount DECIMAL DEFAULT 0, -- in liters
    date DATE DEFAULT CURRENT_DATE
);
