import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { rotaNaoEncontrada, tratarErros } from './middlewares/error.middleware.js';
import routes from './routes/index.js';

const app = express();

app.set('trust proxy', 1); // necessário no Render para obter o IP real (rate limit)
app.use(helmet()); // cabeçalhos HTTP de segurança
app.use(cors({ origin: env.corsOrigins }));
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => res.json({ api: 'Organizador de Tarefas e Estudos', status: 'online' }));
app.use('/api', routes);

app.use(rotaNaoEncontrada);
app.use(tratarErros);

export default app;
