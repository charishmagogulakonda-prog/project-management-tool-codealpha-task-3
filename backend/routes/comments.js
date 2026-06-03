const router = require('express').Router();
const { createClient } = require('@supabase/supabase-js');
const auth = require('../middleware/auth');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Get comments for a task
router.get('/task/:taskId', auth, async (req, res) => {
  try {
    const { data: comments, error } = await supabase
      .from('comments')
      .select('*')
      .eq('task_id', req.params.taskId)
      .order('created_at', { ascending: true });

    if (error) throw error;

    // Get author names
    const commentsWithAuthors = await Promise.all(comments.map(async (comment) => {
      const { data: author } = await supabase
        .from('users')
        .select('id, name, email')
        .eq('id', comment.author_id)
        .single();
      return { ...comment, author };
    }));

    res.json(commentsWithAuthors);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create comment
router.post('/', auth, async (req, res) => {
  try {
    const { content, task_id } = req.body;

    const { data: comment, error } = await supabase
      .from('comments')
      .insert([
        {
          content,
          task_id,
          author_id: req.userId,
          created_at: new Date()
        }
      ])
      .select()
      .single();

    if (error) throw error;

    // Get author info
    const { data: author } = await supabase
      .from('users')
      .select('id, name, email')
      .eq('id', req.userId)
      .single();

    res.json({ ...comment, author });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete comment
router.delete('/:id', auth, async (req, res) => {
  try {
    const { error } = await supabase
      .from('comments')
      .delete()
      .eq('id', req.params.id)
      .eq('author_id', req.userId);

    if (error) throw error;
    res.json({ message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;