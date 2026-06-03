const router = require('express').Router();
const { createClient } = require('@supabase/supabase-js');
const auth = require('../middleware/auth');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Get tasks for a project
router.get('/project/:projectId', auth, async (req, res) => {
  try {
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('project_id', req.params.projectId)
      .order('position', { ascending: true });

    if (error) throw error;

    // Get assignee names for each task
    const tasksWithAssignees = await Promise.all(tasks.map(async (task) => {
      if (task.assignee_id) {
        const { data: assignee } = await supabase
          .from('users')
          .select('name, email')
          .eq('id', task.assignee_id)
          .single();
        return { ...task, assignee };
      }
      return { ...task, assignee: null };
    }));

    res.json(tasksWithAssignees);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create task
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, status, assignee_id, project_id, due_date } = req.body;

    // Get max position for the project
    const { data: maxPosition } = await supabase
      .from('tasks')
      .select('position')
      .eq('project_id', project_id)
      .order('position', { ascending: false })
      .limit(1);

    const position = maxPosition && maxPosition[0] ? maxPosition[0].position + 1 : 0;

    const { data: task, error } = await supabase
      .from('tasks')
      .insert([
        {
          title,
          description,
          status: status || 'todo',
          assignee_id,
          project_id,
          due_date,
          position,
          created_at: new Date(),
          updated_at: new Date()
        }
      ])
      .select()
      .single();

    if (error) throw error;
    res.json(task);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update task
router.put('/:id', auth, async (req, res) => {
  try {
    const { title, description, status, assignee_id, due_date, position } = req.body;

    const { data: task, error } = await supabase
      .from('tasks')
      .update({
        title,
        description,
        status,
        assignee_id,
        due_date,
        position,
        updated_at: new Date()
      })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;
    res.json(task);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete task
router.delete('/:id', auth, async (req, res) => {
  try {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;