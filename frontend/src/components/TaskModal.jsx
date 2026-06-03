import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const TaskModal = ({ task, onClose, onUpdate, projectId }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'todo',
    assignee_id: '',
    due_date: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (task && task.id) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        status: task.status || 'todo',
        assignee_id: task.assignee_id || '',
        due_date: task.due_date || ''
      });
    }
  }, [task]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Validate title
    if (!formData.title.trim()) {
      toast.error('Title is required');
      setLoading(false);
      return;
    }

    try {
      const taskData = {
        title: formData.title,
        description: formData.description,
        status: formData.status,
        assignee_id: formData.assignee_id || null,
        due_date: formData.due_date || null
      };

      console.log('Saving task:', taskData); // Debug log

      if (task && task.id) {
        // Update existing task
        const { data } = await api.put(`/tasks/${task.id}`, taskData);
        console.log('Task updated:', data);
        toast.success('Task updated successfully');
      } else {
        // Create new task
        taskData.project_id = projectId;
        const { data } = await api.post('/tasks', taskData);
        console.log('Task created:', data);
        toast.success('Task created successfully');
      }
      
      onUpdate(); // Refresh the task list
      onClose(); // Close the modal
    } catch (error) {
      console.error('Error saving task:', error);
      console.error('Error response:', error.response);
      toast.error(error.response?.data?.error || 'Failed to save task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      overflow: 'auto'
    }}>
      <div style={{ background: 'white', borderRadius: '8px', padding: '24px', width: '500px', maxHeight: '80vh', overflow: 'auto' }}>
        <h3>{task && task.id ? 'Edit Task' : 'Create Task'}</h3>
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '4px' }}>Title *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '4px' }}>Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows="3"
              style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '4px' }}>Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '4px' }}>Due Date</label>
            <input
              type="date"
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '16px' }}>
            <button 
              type="button" 
              onClick={onClose} 
              style={{ padding: '8px 16px', background: '#ddd', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              style={{ padding: '8px 16px', background: '#0052cc', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              disabled={loading}
            >
              {loading ? 'Saving...' : (task && task.id ? 'Update' : 'Create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;