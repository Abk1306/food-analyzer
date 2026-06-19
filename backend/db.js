const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "srp",
  password: "abk@13", // 👈 PUT YOUR PASSWORD
  port: 5432,
});

pool.connect()
  .then(() => console.log("PostgreSQL Connected ✅"))
  .catch(err => console.log("Connection Error ❌", err));

module.exports = pool;