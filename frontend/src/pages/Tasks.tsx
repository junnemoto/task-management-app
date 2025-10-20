import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import type { Task, User } from '../types/index.js';
import * as api from '../api/index.js';

const Tasks: React.FC = () => {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'todo' as 'todo' | 'in_progress' | 'done',
    assigned_to: null as number | null,
    due_date: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [tasksData, usersData] = await Promise.all([api.getTasks(), api.getUsers()]);
      setTasks(tasksData);
      setUsers(usersData);
    } catch (err) {
      setError('データの読み込みに失敗しました');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTask = () => {
    setEditingTask(null);
    setFormData({
      title: '',
      description: '',
      status: 'todo',
      assigned_to: null,
      due_date: '',
    });
    setShowModal(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      status: task.status,
      assigned_to: task.assigned_to,
      due_date: task.due_date ? task.due_date.split('T')[0] : '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const taskData = {
        ...formData,
        due_date: formData.due_date || null,
      };

      if (editingTask) {
        await api.updateTask(editingTask.id, taskData);
      } else {
        await api.createTask(taskData);
      }

      setShowModal(false);
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'タスクの保存に失敗しました');
    }
  };

  const handleDeleteTask = async (id: number) => {
    if (!confirm('このタスクを削除しますか？')) return;

    try {
      await api.deleteTask(id);
      loadData();
    } catch (err) {
      setError('タスクの削除に失敗しました');
    }
  };

  const handleDragStart = (e: React.DragEvent, task: Task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e: React.DragEvent, newStatus: 'todo' | 'in_progress' | 'done') => {
    e.preventDefault();

    if (!draggedTask || draggedTask.status === newStatus) {
      setDraggedTask(null);
      return;
    }

    try {
      await api.updateTask(draggedTask.id, { ...draggedTask, status: newStatus });
      loadData();
    } catch (err) {
      setError('タスクの更新に失敗しました');
    } finally {
      setDraggedTask(null);
    }
  };

  const getUserName = (userId: number | null) => {
    if (!userId) return '未割り当て';
    const user = users.find((u) => u.id === userId);
    return user ? user.username : '不明';
  };

  const getTasksByStatus = (status: 'todo' | 'in_progress' | 'done') => {
    return tasks.filter((task) => task.status === status);
  };

  const statusConfig = {
    todo: { label: '未着手', color: '#6c757d' },
    in_progress: { label: '進行中', color: '#ffc107' },
    done: { label: '完了', color: '#28a745' },
  };

  if (isLoading) {
    return <div style={styles.loading}>読み込み中...</div>;
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>タスク管理</h1>
        <div style={styles.userInfo}>
          <span style={styles.username}>ようこそ、{user?.username}さん</span>
          <button onClick={logout} style={styles.logoutButton}>
            ログアウト
          </button>
        </div>
      </header>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.content}>
        <button onClick={handleCreateTask} style={styles.createButton}>
          + 新規タスク作成
        </button>

        <div style={styles.boardContainer}>
          {(['todo', 'in_progress', 'done'] as const).map((status) => (
            <div
              key={status}
              style={styles.column}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, status)}
            >
              <div
                style={{
                  ...styles.columnHeader,
                  backgroundColor: statusConfig[status].color,
                }}
              >
                <h2 style={styles.columnTitle}>{statusConfig[status].label}</h2>
                <span style={styles.columnCount}>{getTasksByStatus(status).length}</span>
              </div>

              <div style={styles.columnContent}>
                {getTasksByStatus(status).map((task) => (
                  <div
                    key={task.id}
                    style={styles.taskCard}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task)}
                  >
                    <div style={styles.taskHeader}>
                      <h3 style={styles.taskTitle}>{task.title}</h3>
                    </div>

                    {task.description && (
                      <p style={styles.taskDescription}>{task.description}</p>
                    )}

                    <div style={styles.taskMeta}>
                      <div style={styles.metaItem}>
                        <strong>担当:</strong> {getUserName(task.assigned_to)}
                      </div>
                      {task.due_date && (
                        <div style={styles.metaItem}>
                          <strong>期限:</strong>{' '}
                          {new Date(task.due_date).toLocaleDateString('ja-JP')}
                        </div>
                      )}
                    </div>

                    <div style={styles.taskActions}>
                      <button onClick={() => handleEditTask(task)} style={styles.editButton}>
                        編集
                      </button>
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        style={styles.deleteButton}
                      >
                        削除
                      </button>
                    </div>
                  </div>
                ))}

                {getTasksByStatus(status).length === 0 && (
                  <div style={styles.emptyColumn}>タスクがありません</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <h2 style={styles.modalTitle}>
              {editingTask ? 'タスク編集' : '新規タスク作成'}
            </h2>

            <form onSubmit={handleSubmit}>
              <div style={styles.formGroup}>
                <label style={styles.label}>タイトル *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>説明</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={styles.textarea}
                  rows={4}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>ステータス</label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value as 'todo' | 'in_progress' | 'done',
                    })
                  }
                  style={styles.select}
                >
                  <option value="todo">未着手</option>
                  <option value="in_progress">進行中</option>
                  <option value="done">完了</option>
                </select>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>担当者</label>
                <select
                  value={formData.assigned_to || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      assigned_to: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  style={styles.select}
                >
                  <option value="">未割り当て</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.username}
                    </option>
                  ))}
                </select>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>期限</label>
                <input
                  type="date"
                  value={formData.due_date}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                  style={styles.input}
                />
              </div>

              <div style={styles.modalActions}>
                <button type="submit" style={styles.submitButton}>
                  {editingTask ? '更新' : '作成'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={styles.cancelButton}
                >
                  キャンセル
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: 'white',
    padding: '20px 40px',
    borderBottom: '1px solid #ddd',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    margin: 0,
    color: '#333',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  username: {
    color: '#666',
  },
  logoutButton: {
    padding: '8px 16px',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  content: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '40px 20px',
  },
  createButton: {
    padding: '12px 24px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px',
    marginBottom: '30px',
  },
  boardContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '20px',
  },
  column: {
    backgroundColor: '#e9ecef',
    borderRadius: '8px',
    overflow: 'hidden',
    minHeight: '500px',
  },
  columnHeader: {
    padding: '15px 20px',
    color: 'white',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  columnTitle: {
    margin: 0,
    fontSize: '18px',
    fontWeight: '600' as const,
  },
  columnCount: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: '600' as const,
  },
  columnContent: {
    padding: '15px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
  },
  taskCard: {
    backgroundColor: 'white',
    padding: '16px',
    borderRadius: '6px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    cursor: 'grab',
    transition: 'box-shadow 0.2s',
  },
  taskHeader: {
    marginBottom: '10px',
  },
  taskTitle: {
    margin: 0,
    fontSize: '16px',
    color: '#333',
  },
  taskDescription: {
    color: '#666',
    fontSize: '14px',
    marginBottom: '12px',
    lineHeight: '1.5',
  },
  taskMeta: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '6px',
    marginBottom: '12px',
    fontSize: '13px',
    color: '#666',
  },
  metaItem: {},
  taskActions: {
    display: 'flex',
    gap: '8px',
  },
  editButton: {
    flex: 1,
    padding: '6px 12px',
    backgroundColor: '#17a2b8',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  deleteButton: {
    flex: 1,
    padding: '6px 12px',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  emptyColumn: {
    textAlign: 'center' as const,
    color: '#999',
    fontSize: '14px',
    padding: '20px',
  },
  modal: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '8px',
    width: '100%',
    maxWidth: '500px',
    maxHeight: '90vh',
    overflow: 'auto',
  },
  modalTitle: {
    marginTop: 0,
    marginBottom: '20px',
    color: '#333',
  },
  formGroup: {
    marginBottom: '20px',
  },
  label: {
    display: 'block',
    marginBottom: '5px',
    color: '#333',
    fontWeight: '500' as const,
  },
  input: {
    width: '100%',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    boxSizing: 'border-box' as const,
  },
  textarea: {
    width: '100%',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    boxSizing: 'border-box' as const,
    fontFamily: 'inherit',
  },
  select: {
    width: '100%',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    boxSizing: 'border-box' as const,
  },
  modalActions: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'flex-end',
  },
  submitButton: {
    padding: '10px 20px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  cancelButton: {
    padding: '10px 20px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    fontSize: '18px',
    color: '#666',
  },
  error: {
    backgroundColor: '#fee',
    color: '#c33',
    padding: '10px 20px',
    margin: '20px auto',
    maxWidth: '1400px',
    borderRadius: '4px',
  },
};

export default Tasks;
