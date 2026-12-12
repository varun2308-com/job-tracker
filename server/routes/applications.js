import { Router } from 'express';
import Application from '../models/Application.js';
import { validateApplication } from '../utils/validate.js';

const router = Router();

// Only these fields can be set by the client
const pick = ({ company, role, status, deadline, notes }) => ({ company, role, status, deadline, notes });

router.get('/', async (req, res, next) => {
  try {
    res.json(await Application.find().sort({ createdAt: -1 }));
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  const error = validateApplication(req.body);
  if (error) return res.status(400).json({ message: error });
  try {
    res.status(201).json(await Application.create(pick(req.body)));
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  const error = validateApplication(req.body);
  if (error) return res.status(400).json({ message: error });
  try {
    const updated = await Application.findByIdAndUpdate(req.params.id, pick(req.body), {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ message: 'Application not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Application.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Application not found' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
