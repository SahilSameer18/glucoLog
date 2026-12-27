// Entry point that starts the HTTP server.
import { env } from './src/config/env.js';
import app from './src/app.js';

app.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
});
