import express from 'express';
import {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getUsersForAssignment
} from '../controllers/taskController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// All task routes require authentication
router.use(authenticateToken);

router.get('/tasks', getAllTasks);
router.get('/tasks/:id', getTaskById);
router.post('/tasks', createTask);
router.put('/tasks/:id', updateTask);
router.delete('/tasks/:id', deleteTask);
router.get('/users', getUsersForAssignment);

export default router;
