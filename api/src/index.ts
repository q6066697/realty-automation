import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { offersRouter } from './routes/offers';
import { leadsRouter } from './routes/leads';
import { parseRouter } from './routes/parse';
import { startScheduler } from './scheduler';

const app = express();
const PORT = process.env.API_PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', (_, res) => res.json({ status: 'ok' }));

app.use('/api/offers', offersRouter);
app.use('/api/leads', leadsRouter);
app.use('/api/parse', parseRouter);

app.listen(PORT, () => {
  console.log(`API running on port ${PORT}`);
  startScheduler();
});
