import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import TaskCard from './TaskCard';
import TaskModal from './TaskModal';
import AddMember from './AddMember';
import toast from 'react-hot-toast';

const Board = () => {
  const { id: projectId } = useParams();
  const [tasks, setTasks] = useState([]);
  const [columns] = useState([
    { id: 'todo', title: 'To Do', color: '#f4f5f7' },
    { id: 'in-progress', title: 'In Progress', color: '#fff3e0' },
    { id: 'done', title: 'Done', color: '#e3fcef' }
  ]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showAddMember, setShowAddMember] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, [projectId]);

  const fetchTasks = async () => {
    try {
      const { data } = await api.get(`/tasks/project/${projectId}`);
      setTasks(data);
    } catch (error) {
      toast.error('Failed to load tasks');
    }
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task || task.status === newStatus) return;
    
    try {
      await api.put(`/tasks/${taskId}`, { ...task, status: newStatus });
      setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
      toast.success('Task moved');
    } catch (error) {
      toast.error('Failed to move task');
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks(tasks.filter(t => t.id !== taskId));
      toast.success('Task deleted');
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const getTasksByStatus = (status) => {
    return tasks.filter(task => task.status === status);
  };

  const handleDragStart = (e, taskId, currentStatus) => {
    e.dataTransfer.setData('taskId', taskId);
    e.dataTransfer.setData('currentStatus', currentStatus);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, newStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    const currentStatus = e.dataTransfer.getData('currentStatus');
    
    if (currentStatus !== newStatus) {
      updateTaskStatus(taskId, newStatus);
    }
  };

  return (
    <div style={{ padding: '32px 20px' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2>Project Board</h2>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              onClick={() => setSelectedTask({})} 
              style={{ padding: '10px 20px', background: '#0052cc', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              + Add Task
            </button>
            <button 
              onClick={() => setShowAddMember(true)} 
              style={{ padding: '10px 20px', background: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              + Add Member
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '20px', overflowX: 'auto' }}>
          {columns.map(column => (
            <div
              key={column.id}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, column.id)}
              style={{
                flex: 1,
                minWidth: '300px',
                background: column.color,
                borderRadius: '8px',
                padding: '16px'
              }}
            >
              <h3 style={{ marginBottom: '16px', paddingBottom: '8px', borderBottom: '2px solid #0052cc' }}>
                {column.title} ({getTasksByStatus(column.id).length})
              </h3>
              <div style={{ minHeight: '200px' }}>
                {getTasksByStatus(column.id).map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onClick={() => setSelectedTask(task)}
                    onDragStart={(e) => handleDragStart(e, task.id, task.status)}
                    onDelete={deleteTask}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {selectedTask && (
          <TaskModal
            task={selectedTask}
            onClose={() => setSelectedTask(null)}
            onUpdate={fetchTasks}
            projectId={projectId}
          />
        )}

        {showAddMember && (
          <AddMember
            projectId={projectId}
            onClose={() => setShowAddMember(false)}
          />
        )}
      </div>
    </div>
  );
};

export default Board;