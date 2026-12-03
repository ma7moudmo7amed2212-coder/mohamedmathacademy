import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import api from './routes/api.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL?.split(',') || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'Mohamed Abdelhakam Math Academy API' }));
app.use('/api', api);
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'حدث خطأ في الخادم', details: process.env.NODE_ENV === 'development' ? err.message : undefined });
});
const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`Math Academy API running on port ${port}`));
