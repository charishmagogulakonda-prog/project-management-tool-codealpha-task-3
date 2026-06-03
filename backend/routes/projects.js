const router = require('express').Router();
const { createClient } = require('@supabase/supabase-js');
const auth = require('../middleware/auth');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Get all projects for current user
router.get('/', auth, async (req, res) => {
  try {
    const { data: memberProjects, error: memberError } = await supabase
      .from('project_members')
      .select('project_id')
      .eq('user_id', req.userId);

    if (memberError) throw memberError;

    const projectIds = memberProjects.map(mp => mp.project_id);
    
    if (projectIds.length === 0) {
      return res.json([]);
    }

    const { data: projects, error: projectsError } = await supabase
      .from('projects')
      .select('*')
      .in('id', projectIds);

    if (projectsError) throw projectsError;

    const projectsWithOwners = await Promise.all(projects.map(async (project) => {
      const { data: owner } = await supabase
        .from('users')
        .select('name, email')
        .eq('id', project.owner_id)
        .single();
      
      return {
        ...project,
        owner: owner || { name: 'Unknown', email: '' }
      };
    }));

    res.json(projectsWithOwners);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single project with details
router.get('/:id', auth, async (req, res) => {
  try {
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (projectError) throw projectError;

    const { data: owner } = await supabase
      .from('users')
      .select('name, email')
      .eq('id', project.owner_id)
      .single();

    const { data: members, error: membersError } = await supabase
      .from('project_members')
      .select('user_id')
      .eq('project_id', req.params.id);

    if (membersError) throw membersError;

    const memberDetails = await Promise.all(members.map(async (member) => {
      const { data: user } = await supabase
        .from('users')
        .select('id, name, email')
        .eq('id', member.user_id)
        .single();
      return { user };
    }));

    res.json({
      ...project,
      owner,
      project_members: memberDetails
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create project
router.post('/', auth, async (req, res) => {
  try {
    const { name, description } = req.body;

    const { data: project, error: projectError } = await supabase
      .from('projects')
      .insert([
        {
          name,
          description,
          owner_id: req.userId,
          created_at: new Date()
        }
      ])
      .select()
      .single();

    if (projectError) throw projectError;

    const { error: memberError } = await supabase
      .from('project_members')
      .insert([
        {
          project_id: project.id,
          user_id: req.userId
        }
      ]);

    if (memberError) throw memberError;

    res.json(project);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update project
router.put('/:id', auth, async (req, res) => {
  try {
    const { name, description } = req.body;
    const projectId = req.params.id;

    // Check if user is owner
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('owner_id')
      .eq('id', projectId)
      .single();

    if (projectError) throw projectError;
    
    if (project.owner_id !== req.userId) {
      return res.status(403).json({ error: 'Only project owner can update project' });
    }

    const { data: updatedProject, error: updateError } = await supabase
      .from('projects')
      .update({ name, description, updated_at: new Date() })
      .eq('id', projectId)
      .select()
      .single();

    if (updateError) throw updateError;
    res.json(updatedProject);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Add member to project
router.post('/:id/members', auth, async (req, res) => {
  try {
    const { email } = req.body;
    const projectId = req.params.id;
    
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('owner_id')
      .eq('id', projectId)
      .single();

    if (projectError) throw projectError;
    
    if (String(project.owner_id) !== String(req.userId)) {
      return res.status(403).json({ error: 'Only project owner can add members' });
    }
    
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { data: existing } = await supabase
      .from('project_members')
      .select('*')
      .eq('project_id', projectId)
      .eq('user_id', user.id)
      .single();

    if (existing) {
      return res.status(400).json({ error: 'User already a member' });
    }

    const { error: memberError } = await supabase
      .from('project_members')
      .insert({
        project_id: projectId,
        user_id: user.id,
        joined_at: new Date()
      });

    if (memberError) throw memberError;

    res.json({ message: 'Member added successfully' });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Remove member from project
router.delete('/:id/members/:userId', auth, async (req, res) => {
  try {
    const projectId = req.params.id;
    const memberId = req.params.userId;

    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('owner_id')
      .eq('id', projectId)
      .single();

    if (projectError) throw projectError;
    
    if (project.owner_id !== req.userId) {
      return res.status(403).json({ error: 'Only project owner can remove members' });
    }

    if (memberId === project.owner_id) {
      return res.status(400).json({ error: 'Cannot remove project owner' });
    }

    const { error: deleteError } = await supabase
      .from('project_members')
      .delete()
      .eq('project_id', projectId)
      .eq('user_id', memberId);

    if (deleteError) throw deleteError;
    res.json({ message: 'Member removed successfully' });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete project
router.delete('/:id', auth, async (req, res) => {
  try {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', req.params.id)
      .eq('owner_id', req.userId);

    if (error) throw error;
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;