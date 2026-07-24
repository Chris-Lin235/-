import cors from 'cors';
import express from 'express';
import morgan from 'morgan';
import { env } from './lib/env';
import { authRouter } from './routes/auth';
import { customersRouter } from './routes/customers';

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRouter);
app.use('/api/customers', customersRouter);

app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

app.listen(env.port, () => {
  console.log(`AI Customer CRM backend listening on port ${env.port}`);
});
