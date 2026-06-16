class Node {
  constructor(keys = [], children = [], id = null) {
    this.id = id || `node-${Math.random().toString(36).substring(2, 11)}`;
    this.keys = [...keys]; // Can have 1 or 2 keys (temporarily 3 during split)
    this.children = [...children]; // Can have 0, 2, or 3 children (temporarily 4 during split)
    this.isLeaf = children.length === 0;
  }
}

function cloneTree(node) {
  if (!node) return null;
  return {
    id: node.id,
    keys: [...node.keys],
    isLeaf: node.isLeaf,
    children: node.children.map(cloneTree),
  };
}

export class TwoThreeTree {
  constructor() {
    this.root = null;
    this.steps = [];
  }

  recordStep(highlightIds, color, message, action) {
    this.steps.push({
      tree: cloneTree(this.root),
      highlight: {
        nodes: [...highlightIds],
        color: color, // 'green' | 'red' | 'yellow' | 'blue'
      },
      message: message,
      action: action,
    });
  }

  // ----------------------------------------------------
  // SEARCH OPERATION
  // ----------------------------------------------------
  search(key) {
    this.steps = [];
    if (!this.root) {
      this.recordStep([], 'red', 'Tree is empty. Key cannot be found.', 'notFound');
      return { steps: this.steps, found: false };
    }

    const found = this.searchRec(this.root, key, []);
    return { steps: this.steps, found };
  }

  searchRec(node, key, path) {
    const newPath = [...path, node.id];
    this.recordStep(newPath, 'yellow', `Searching: Examining node with keys [${node.keys.join(', ')}]`, 'traverse');

    // Check if key is in this node
    const idx = node.keys.indexOf(key);
    if (idx !== -1) {
      this.recordStep(newPath, 'green', `Found key ${key} at node [${node.keys.join(', ')}]!`, 'found');
      return true;
    }

    if (node.isLeaf) {
      this.recordStep(newPath, 'red', `Reached leaf node [${node.keys.join(', ')}] but key ${key} was not found.`, 'notFound');
      return false;
    }

    // Determine which child to traverse
    let childIdx = 0;
    if (key < node.keys[0]) {
      childIdx = 0;
    } else if (node.keys.length === 1 || key < node.keys[1]) {
      childIdx = 1;
    } else {
      childIdx = 2;
    }

    this.recordStep(newPath, 'yellow', `Comparing ${key}: key fits in child branch index ${childIdx}. Moving down.`, 'compare');
    return this.searchRec(node.children[childIdx], key, newPath);
  }

  // ----------------------------------------------------
  // INSERT OPERATION
  // ----------------------------------------------------
  insert(key) {
    this.steps = [];

    // Pre-check duplicate
    if (this.root) {
      const searchRes = this.searchRecForInsert(this.root, key);
      if (searchRes) {
        this.recordStep([searchRes.id], 'red', `Key ${key} already exists in the tree. Duplicates are not allowed.`, 'notFound');
        return { steps: this.steps, success: false };
      }
      // Clear steps recorded during check search to keep insert clean
      this.steps = [];
    }

    if (!this.root) {
      this.root = new Node([key]);
      this.recordStep([this.root.id], 'green', `Tree was empty. Created root node with key ${key}.`, 'insert');
      return { steps: this.steps, success: true };
    }

    const splitResult = this.insertRec(this.root, key, []);
    if (splitResult) {
      // Root split
      const oldRootId = this.root.id;
      this.root = new Node(
        [splitResult.promotedKey],
        [splitResult.leftChild, splitResult.rightChild]
      );
      this.recordStep(
        [this.root.id],
        'green',
        `Root split! Promoted key ${splitResult.promotedKey} to a new root. Height increases.`,
        'split'
      );
    }

    return { steps: this.steps, success: true };
  }

  searchRecForInsert(node, key) {
    if (node.keys.includes(key)) return node;
    if (node.isLeaf) return null;
    let childIdx = 0;
    if (key < node.keys[0]) {
      childIdx = 0;
    } else if (node.keys.length === 1 || key < node.keys[1]) {
      childIdx = 1;
    } else {
      childIdx = 2;
    }
    return this.searchRecForInsert(node.children[childIdx], key);
  }

  insertRec(node, key, path) {
    const currentPath = [...path, node.id];
    this.recordStep(currentPath, 'yellow', `Traversing: Comparing key ${key} with keys [${node.keys.join(', ')}]`, 'compare');

    if (node.isLeaf) {
      // Insert key into sorted leaf
      this.insertIntoKeys(node, key);
      this.recordStep(
        [node.id],
        'cyan',
        `Inserted key ${key} into leaf node. Keys: [${node.keys.join(', ')}]`,
        'insert'
      );

      if (node.keys.length <= 2) {
        return null; // Node is a valid 3-node now, no split
      }

      // Split needed (temporary 4-node)
      this.recordStep(
        [node.id],
        'yellow',
        `Leaf node [${node.keys.join(', ')}] has 3 keys. Initiating split...`,
        'split'
      );
      return this.splitNode(node);
    }

    // Internal node: find child to recurse
    let childIdx = 0;
    if (key < node.keys[0]) {
      childIdx = 0;
    } else if (node.keys.length === 1 || key < node.keys[1]) {
      childIdx = 1;
    } else {
      childIdx = 2;
    }

    const splitResult = this.insertRec(node.children[childIdx], key, currentPath);

    if (splitResult) {
      // Child split, promote key up to this node
      this.insertIntoKeys(node, splitResult.promotedKey);
      // Replace old child with the two split child nodes
      node.children.splice(childIdx, 1, splitResult.leftChild, splitResult.rightChild);

      this.recordStep(
        [node.id],
        'cyan',
        `Promoted key ${splitResult.promotedKey} to parent. Node keys: [${node.keys.join(', ')}]`,
        'insert'
      );

      if (node.keys.length <= 2) {
        return null; // Parent is valid 3-node now
      }

      // Parent needs split
      this.recordStep(
        [node.id],
        'yellow',
        `Parent node [${node.keys.join(', ')}] has 3 keys. Splitting parent...`,
        'split'
      );
      return this.splitNode(node);
    }

    return null;
  }

  insertIntoKeys(node, key) {
    let idx = 0;
    while (idx < node.keys.length && node.keys[idx] < key) {
      idx++;
    }
    node.keys.splice(idx, 0, key);
  }

  splitNode(node) {
    // node keys are k0, k1, k2. k1 is promoted.
    const k0 = node.keys[0];
    const k1 = node.keys[1];
    const k2 = node.keys[2];

    let leftChild, rightChild;

    if (node.isLeaf) {
      leftChild = new Node([k0], [], node.id); // reuse node.id for left child
      rightChild = new Node([k2], []);
    } else {
      leftChild = new Node([k0], [node.children[0], node.children[1]], node.id);
      rightChild = new Node([k2], [node.children[2], node.children[3]]);
    }

    return {
      promotedKey: k1,
      leftChild: leftChild,
      rightChild: rightChild,
    };
  }

  // ----------------------------------------------------
  // DELETE OPERATION
  // ----------------------------------------------------
  delete(key) {
    this.steps = [];
    if (!this.root) {
      this.recordStep([], 'red', 'Tree is empty. Cannot delete key.', 'notFound');
      return { steps: this.steps, success: false };
    }

    // Verify key exists
    const exists = this.searchRecForInsert(this.root, key);
    if (!exists) {
      this.recordStep([], 'red', `Key ${key} does not exist in the tree.`, 'notFound');
      return { steps: this.steps, success: false };
    }

    // Perform deletion
    const underflow = this.deleteRec(this.root, key, []);

    if (underflow && this.root.keys.length === 0) {
      if (this.root.isLeaf) {
        this.root = null;
        this.recordStep([], 'green', 'The last element was deleted. The tree is now empty.', 'merge');
      } else {
        const oldRoot = this.root;
        this.root = this.root.children[0];
        this.recordStep(
          [this.root.id],
          'green',
          `Root underflowed and became empty. Collapsing height. Sibling child becomes the new root.`,
          'merge'
        );
      }
    } else {
      this.recordStep(
        this.root ? [this.root.id] : [],
        'green',
        `Successfully deleted key ${key}. Tree restructuring complete.`,
        'found'
      );
    }

    return { steps: this.steps, success: true };
  }

  deleteRec(node, key, path) {
    const currentPath = [...path, node.id];
    this.recordStep(currentPath, 'yellow', `Examining node [${node.keys.join(', ')}] to delete ${key}`, 'compare');

    const keyIdx = node.keys.indexOf(key);

    if (keyIdx !== -1) {
      // Key found in this node
      if (node.isLeaf) {
        node.keys.splice(keyIdx, 1);
        this.recordStep(
          [node.id],
          'cyan',
          `Found key ${key} in leaf node. Removed it. Node keys now: [${node.keys.join(', ')}]`,
          'delete'
        );
        return node.keys.length === 0; // Return true if underflowed
      } else {
        // Internal node: swap with successor
        // Successor is the leftmost element in node.children[keyIdx + 1]
        let succNode = node.children[keyIdx + 1];
        const succPath = [...currentPath, succNode.id];
        while (!succNode.isLeaf) {
          succNode = succNode.children[0];
          succPath.push(succNode.id);
        }
        const succKey = succNode.keys[0];

        // Swap key with successor in steps
        this.recordStep(
          [node.id, succNode.id],
          'yellow',
          `Key ${key} is in internal node. Finding in-order successor... Swapping ${key} with successor ${succKey} in leaf node.`,
          'traverse'
        );

        node.keys[keyIdx] = succKey;
        succNode.keys[0] = key;

        this.recordStep(
          [node.id, succNode.id],
          'cyan',
          `Swapped. Now deleting ${key} from leaf node.`,
          'delete'
        );

        // Recursively delete from successor child
        const underflow = this.deleteRec(node.children[keyIdx + 1], key, currentPath);
        if (underflow) {
          return this.resolveUnderflow(node, keyIdx + 1, currentPath);
        }
        return false;
      }
    }

    // Key not in this node, traverse down
    if (node.isLeaf) {
      return false; // Key not found
    }

    let childIdx = 0;
    if (key < node.keys[0]) {
      childIdx = 0;
    } else if (node.keys.length === 1 || key < node.keys[1]) {
      childIdx = 1;
    } else {
      childIdx = 2;
    }

    const underflow = this.deleteRec(node.children[childIdx], key, currentPath);
    if (underflow) {
      return this.resolveUnderflow(node, childIdx, currentPath);
    }
    return false;
  }

  resolveUnderflow(parent, childIdx, path) {
    const child = parent.children[childIdx];
    const leftSibling = childIdx > 0 ? parent.children[childIdx - 1] : null;
    const rightSibling = childIdx < parent.children.length - 1 ? parent.children[childIdx + 1] : null;

    // Case 1: Borrow from Right Sibling (Rotate Left)
    if (rightSibling && rightSibling.keys.length === 2) {
      const parentKey = parent.keys[childIdx];
      const siblingKey = rightSibling.keys[0];

      child.keys.push(parentKey);
      parent.keys[childIdx] = siblingKey;
      rightSibling.keys.shift();

      if (!rightSibling.isLeaf) {
        child.children.push(rightSibling.children.shift());
      }
      child.isLeaf = child.children.length === 0;
      rightSibling.isLeaf = rightSibling.children.length === 0;

      this.recordStep(
        [parent.id, child.id, rightSibling.id],
        'blue',
        `Underflow resolved: Rotating left. Borrowed parent key ${parentKey} into child, and promoted ${siblingKey} from right sibling.`,
        'rotate'
      );
      return false;
    }

    // Case 2: Borrow from Left Sibling (Rotate Right)
    if (leftSibling && leftSibling.keys.length === 2) {
      const parentKey = parent.keys[childIdx - 1];
      const siblingKey = leftSibling.keys[1];

      child.keys.unshift(parentKey);
      parent.keys[childIdx - 1] = siblingKey;
      leftSibling.keys.pop();

      if (!leftSibling.isLeaf) {
        child.children.unshift(leftSibling.children.pop());
      }
      child.isLeaf = child.children.length === 0;
      leftSibling.isLeaf = leftSibling.children.length === 0;

      this.recordStep(
        [parent.id, child.id, leftSibling.id],
        'blue',
        `Underflow resolved: Rotating right. Borrowed parent key ${parentKey} into child, and promoted ${siblingKey} from left sibling.`,
        'rotate'
      );
      return false;
    }

    // Case 3: Merge with Right Sibling
    if (rightSibling) {
      const parentKey = parent.keys[childIdx];

      child.keys = [...child.keys, parentKey, ...rightSibling.keys];
      child.children = [...child.children, ...rightSibling.children];
      child.isLeaf = child.children.length === 0;

      parent.keys.splice(childIdx, 1);
      parent.children.splice(childIdx + 1, 1);

      this.recordStep(
        [parent.id, child.id],
        'blue',
        `Underflow: Merging child with right sibling. Pulled down parent key ${parentKey}.`,
        'merge'
      );
      return parent.keys.length === 0; // Return true if parent underflows
    }

    // Case 4: Merge with Left Sibling
    if (leftSibling) {
      const parentKey = parent.keys[childIdx - 1];

      leftSibling.keys = [...leftSibling.keys, parentKey, ...child.keys];
      leftSibling.children = [...leftSibling.children, ...child.children];
      leftSibling.isLeaf = leftSibling.children.length === 0;

      parent.keys.splice(childIdx - 1, 1);
      parent.children.splice(childIdx, 1);

      this.recordStep(
        [parent.id, leftSibling.id],
        'blue',
        `Underflow: Merging child with left sibling. Pulled down parent key ${parentKey}.`,
        'merge'
      );
      return parent.keys.length === 0; // Return true if parent underflows
    }

    return false;
  }
}
