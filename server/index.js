import { createApp } from './app.js';
import { createDatabase } from './db.js';

const port = Number(process.env.PORT ?? 3000);

try {
  const db = createDatabase();
  const app = createApp({ db });

  await db.init();

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on port ${port}`);
  });
} catch (error) {
  console.error('Failed to start server.');
  console.error(error);
  process.exit(1);
}
