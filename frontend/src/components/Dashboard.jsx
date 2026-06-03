import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const { data } = await api.get('/projects');
      setProjects(data);
    } catch (error) {
      toast.error('Failed to load projects');
    }
  };

  const createProject = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/projects', newProject);
      setProjects([...projects, data]);
      setShowModal(false);
      setNewProject({ name: '', description: '' });
      toast.success('Project created!');
    } catch (error) {
      toast.error('Failed to create project');
    }
  };

  const deleteProject = async (projectId, projectName) => {
    if (window.confirm(`Are you sure you want to delete "${projectName}"? All tasks and comments will be permanently deleted.`)) {
      try {
        await api.delete(`/projects/${projectId}`);
        toast.success('Project deleted successfully');
        fetchProjects(); // Refresh list
      } catch (error) {
        toast.error(error.response?.data?.error || 'Failed to delete project');
      }
    }
  };

  return (
    <div style={{ padding: '32px 20px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <h2>My Projects</h2>
        <button 
          onClick={() => setShowModal(true)} 
          style={{ padding: '10px 20px', background: '#0052cc', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          + New Project
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
        {projects.map((project) => (
          <div 
            key={project.id} 
            style={{ 
              background: 'white', 
              borderRadius: '8px', 
              padding: '16px', 
              boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
              position: 'relative'
            }}
          >
            <div 
              onClick={() => navigate(`/project/${project.id}`)} 
              style={{ cursor: 'pointer' }}
            >
              <h3>{project.name}</h3>
              <p style={{ color: '#666', marginTop: '8px' }}>
                {project.description || 'No description'}
              </p>
              <small style={{ color: '#999', marginTop: '12px', display: 'block' }}>
                Owner: {project.owner?.name || 'You'}
              </small>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteProject(project.id, project.name);
              }}
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                background: '#ff4d4f',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                padding: '4px 12px',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              Delete
            </button>
          </div>
        ))}
      </div>

      {showModal && (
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
          zIndex: 1000
        }}>
          <div style={{ background: 'white', borderRadius: '8px', padding: '24px', width: '400px' }}>
            <h3>Create New Project</h3>
            <form onSubmit={createProject}>
              <div style={{ marginBottom: '16px' }}>
                <label>Project Name</label>
                <input
                  type="text"
                  value={newProject.name}
                  onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                  required
                  style={{ width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label>Description</label>
                <textarea
                  value={newProject.description}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                  rows="3"
                  style={{ width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '8px 16px', background: '#ddd', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="submit" style={{ padding: '8px 16px', background: '#0052cc', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;