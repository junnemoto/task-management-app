import { Response } from 'express';
import { dbRun, dbGet, dbAll } from '../database';
import { AuthRequest, Task } from '../types';

export const getAllTasks = async (req: AuthRequest, res: Response) => {
  try {
    const tasks = await dbAll('SELECT * FROM tasks ORDER BY created_at DESC') as Task[];
    res.json(tasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getTaskById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const task = await dbGet('SELECT * FROM tasks WHERE id = ?', [id]) as Task | undefined;

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createTask = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, status, assigned_to, due_date } = req.body;
    const created_by = req.user!.id;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const result = await dbRun(
      `INSERT INTO tasks (title, description, status, assigned_to, due_date, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, description || null, status || 'todo', assigned_to || null, due_date || null, created_by]
    );

    const taskId = result.lastID;
    const task = await dbGet('SELECT * FROM tasks WHERE id = ?', [taskId]) as Task;

    res.status(201).json(task);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateTask = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, status, assigned_to, due_date } = req.body;

    // Check if task exists
    const existingTask = await dbGet('SELECT * FROM tasks WHERE id = ?', [id]);
    if (!existingTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    await dbRun(
      `UPDATE tasks
       SET title = ?, description = ?, status = ?, assigned_to = ?, due_date = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [title, description, status, assigned_to || null, due_date || null, id]
    );

    const updatedTask = await dbGet('SELECT * FROM tasks WHERE id = ?', [id]) as Task;
    res.json(updatedTask);
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteTask = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Check if task exists
    const existingTask = await dbGet('SELECT * FROM tasks WHERE id = ?', [id]);
    if (!existingTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    await dbRun('DELETE FROM tasks WHERE id = ?', [id]);
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getUsersForAssignment = async (req: AuthRequest, res: Response) => {
  try {
    const users = await dbAll('SELECT id, username, email FROM users') as Array<{ id: number; username: string; email: string }>;
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
