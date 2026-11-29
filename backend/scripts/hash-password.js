// Usage: node scripts/hash-password.js "YourChosenPassword"
// Prints a bcrypt hash you can paste into the admin_users.password_hash column,
// or use to update the seed row in database/schema.sql.
const bcrypt = require('bcrypt');

const password = process.argv[2];
if (!password) {
  console.error('Usage: node scripts/hash-password.js "YourChosenPassword"');
  process.exit(1);
}

bcrypt
  .hash(password, 10)
  .then((hash) => {
    console.log('\nBcrypt hash:\n');
    console.log(hash);
    console.log('\nUse this in an INSERT/UPDATE for the admin_users table.\n');
  })
  .catch((err) => {
    console.error('Failed to hash password:', err.message);
    process.exit(1);
  });
