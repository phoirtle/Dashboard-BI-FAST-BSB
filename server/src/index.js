import { app } from './app.js';
import { config } from './config.js';
// Hanya localhost: belum ada autentikasi.
app.listen(config.port, '127.0.0.1', () => console.log(`API di http://127.0.0.1:${config.port}`));