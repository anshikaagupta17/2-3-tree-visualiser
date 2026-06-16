import express from 'express';
import cors from 'cors';
import { TwoThreeTree } from './twoThreeTree.js';

const app = express();
const PORT = process.env.PORT || 5000;

// ✅ Explicitly allow your Render frontend URL to talk to this backend
app.use(cors({
  origin: 'https://two-3-tree-visualiser.onrender.com'
}));

app.use(express.json());

// In-memory 2-3 Tree instance
let tree = new TwoThreeTree();

// Helper to check if key is valid integer
const validateKey = (key) => {
  const num = Number(key);
  if (isNaN(num) || !Number.isInteger(num)) {
    return { valid: false, message: 'Key must be a valid integer.' };
  }
  if (num < -999 || num > 9999) {
    return { valid: false, message: 'Key must be between -999 and 9999.' };
  }
  return { valid: true, value: num };
};

// GET current tree state
app.get('/api/tree', (req, res) => {
  try {
    const serialized = tree.root ? {
      id: tree.root.id,
      keys: [...tree.root.keys],
      isLeaf: tree.root.isLeaf,
      children: tree.root.children.map(function c(node) {
        if (!node) return null;
        return {
          id: node.id,
          keys: [...node.keys],
          isLeaf: node.isLeaf,
          children: node.children.map(c)
        };
      })
    } : null;
    res.json({ tree: serialized });
  } catch (error) {
    console.error('Error fetching tree:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST insert key
app.post('/api/insert', (req, res) => {
  const { key } = req.body;
  const validation = validateKey(key);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.message });
  }

  try {
    const result = tree.insert(validation.value);
    const serializedRoot = tree.root ? {
      id: tree.root.id,
      keys: [...tree.root.keys],
      isLeaf: tree.root.isLeaf,
      children: tree.root.children.map(function c(node) {
        if (!node) return null;
        return {
          id: node.id,
          keys: [...node.keys],
          isLeaf: node.isLeaf,
          children: node.children.map(c)
        };
      })
    } : null;
    res.json({
      success: result.success,
      steps: tree.steps,
      finalTree: serializedRoot,
      error: result.success ? null : `Key ${validation.value} already exists.`
    });
  } catch (error) {
    console.error('Error inserting key:', error);
    res.status(500).json({ error: 'Internal server error during insertion' });
  }
});

// POST delete key
app.post('/api/delete', (req, res) => {
  const { key } = req.body;
  const validation = validateKey(key);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.message });
  }

  try {
    const result = tree.delete(validation.value);
    const serializedRoot = tree.root ? {
      id: tree.root.id,
      keys: [...tree.root.keys],
      isLeaf: tree.root.isLeaf,
      children: tree.root.children.map(function c(node) {
        if (!node) return null;
        return {
          id: node.id,
          keys: [...node.keys],
          isLeaf: node.isLeaf,
          children: node.children.map(c)
        };
      })
    } : null;
    res.json({
      success: result.success,
      steps: tree.steps,
      finalTree: serializedRoot,
      error: result.success ? null : `Key ${validation.value} does not exist in the tree.`
    });
  } catch (error) {
    console.error('Error deleting key:', error);
    res.status(500).json({ error: 'Internal server error during deletion' });
  }
});

// POST search key
app.post('/api/search', (req, res) => {
  const { key } = req.body;
  const validation = validateKey(key);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.message });
  }

  try {
    const result = tree.search(validation.value);
    res.json({
      steps: result.steps,
      found: result.found
    });
  } catch (error) {
    console.error('Error searching key:', error);
    res.status(500).json({ error: 'Internal server error during search' });
  }
});

// POST reset tree
app.post('/api/reset', (req, res) => {
  try {
    tree = new TwoThreeTree();
    res.json({ tree: null });
  } catch (error) {
    console.error('Error resetting tree:', error);
    res.status(500).json({ error: 'Internal server error during reset' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});