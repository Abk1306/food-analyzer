const db = require("./db");
const fs = require("fs");
const path = require("path");

async function initDatabase() {
  try {
    const schemaPath = path.join(__dirname, "schema.sql");
    const schema = fs.readFileSync(schemaPath, "utf8");

    // Split by semicolon and execute each statement
    const statements = schema.split(";").filter(stmt => stmt.trim());

    for (const statement of statements) {
      await db.query(statement);
      console.log("✅ Executed:", statement.substring(0, 50) + "...");
    }

    // Add role column if not exists
    await db.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'user'");
    console.log("✅ Executed: ALTER TABLE users ADD COLUMN IF NOT EXISTS role...");

    // Insert default admin if not exists
    const bcrypt = require("bcryptjs");
    const hashedAdminPassword = await bcrypt.hash("admin123", 10);
    await db.query(`
      INSERT INTO users (name, email, password, role)
      VALUES ('Admin', 'admin@healthhub.com', $1, 'admin')
      ON CONFLICT (email) DO NOTHING
    `, [hashedAdminPassword]);
    console.log("✅ Executed: Insert default admin user...");

    console.log("\n🎉 Database initialized successfully!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Database initialization error:", err.message);
    process.exit(1);
  }
}

initDatabase();
