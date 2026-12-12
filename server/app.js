import express from 'express';
import cors from 'cors';
import applications from './routes/applications.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/applications', applications);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

app.use((err, req, res, next) => {
  if (err.name === 'ValidationError' || err.name === 'CastError' || err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: err.message });
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server' });
});

export default app;
