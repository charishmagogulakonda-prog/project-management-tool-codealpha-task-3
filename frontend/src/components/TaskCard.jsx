import React from 'react';

const TaskCard = ({ task, onClick, onDragStart, onDelete }) => {
  const handleDelete = (e) => {
    e.stopPropagation(); // Prevent opening task modal
    if (window.confirm(`Delete task "${task.title}"?`)) {
      onDelete(task.id);
    }
  };

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onClick={onClick}
      style={{
        background: 'white',
        borderRadius: '8px',
        padding: '12px',
        marginBottom: '8px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
        cursor: 'pointer',
        transition: 'transform 0.2s',
        position: 'relative'
      }}
      onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
      onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
    >
      <h4 style={{ marginBottom: '8px', fontSize: '14px', paddingRight: '50px' }}>{task.title}</h4>
      {task.description && (
        <p style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
          {task.description.substring(0, 80)}{task.description.length > 80 ? '...' : ''}
        </p>
      )}
      {task.assignee && (
        <div style={{ fontSize: '11px', color: '#0052cc', marginTop: '8px' }}>
          👤 {task.assignee.name}
        </div>
      )}
      {task.due_date && (
        <div style={{ fontSize: '10px', color: '#999', marginTop: '4px' }}>
          📅 {new Date(task.due_date).toLocaleDateString()}
        </div>
      )}
      <button
        onClick={handleDelete}
        style={{
          position: 'absolute',
          top: '8px',
          right: '8px',
          background: '#ff4d4f',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          padding: '2px 8px',
          cursor: 'pointer',
          fontSize: '11px'
        }}
      >
        Delete
      </button>
    </div>
  );
};

export default TaskCard;