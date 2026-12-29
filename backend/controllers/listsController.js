const { readLists, saveLists } = require("../utils/storage");

// GET /api/lists
function getAllLists(req, res) {
  const lists = readLists();
  res.status(200).json({
    count: lists.length,
    data: lists,
  });
}

// POST /api/lists
function createList(req, res) {
  const lists = readLists();
  const { title, options } = req.body;

  const nextId = lists.length > 0 ? Math.max(...lists.map((l) => l.id)) + 1 : 1;

  const newList = {
    id: nextId,
    title: title.trim(),
    options: options.map((opt, index) => ({
      id: index + 1,
      name: opt.name.trim(),
      weight: Number(opt.weight) > 0 ? Number(opt.weight) : 1,
    })),
    eliminated: [],
    history: [],
  };

  lists.push(newList);
  saveLists(lists);

  res.status(201).json({
    message: "List created successfully!",
    data: newList,
  });
}

// PATCH /api/lists/:id
function updateList(req, res) {
  const lists = readLists();
  const id = Number(req.params.id);
  const list = lists.find((item) => item.id === id);

  if (!list) {
    return res.status(404).json({ error: `List with id ${id} not found.` });
  }

  const { title, options } = req.body || {};
  if (title && typeof title === "string" && title.trim()) {
    list.title = title.trim();
  }
  if (Array.isArray(options) && options.length >= 2) {
    list.options = options.map((opt, index) => ({
      id: index + 1,
      name: opt.name.trim(),
      weight: Number(opt.weight) > 0 ? Number(opt.weight) : 1,
    }));
    // Keep only eliminated names that still exist in the updated options
    const validNames = new Set(list.options.map((o) => o.name));
    list.eliminated = (list.eliminated || []).filter((n) => validNames.has(n));
  }

  saveLists(lists);

  res.status(200).json({
    message: "List updated successfully!",
    data: list,
  });
}

// DELETE /api/lists/:id
function deleteList(req, res) {
  const lists = readLists();
  const id = Number(req.params.id);
  const index = lists.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ error: `List with id ${id} not found.` });
  }

  const [deleted] = lists.splice(index, 1);
  saveLists(lists);

  res.status(200).json({
    message: "List deleted successfully!",
    data: deleted,
  });
}

// POST /api/lists/:id/spin — Elimination Spin (removes winner from remaining pool)
function spinList(req, res) {
  const lists = readLists();
  const id = Number(req.params.id);
  const list = lists.find((item) => item.id === id);

  if (!list) {
    return res.status(404).json({ error: `List with id ${id} not found.` });
  }

  if (!Array.isArray(list.eliminated)) {
    list.eliminated = [];
  }

  const remaining = list.options.filter(
    (opt) => !list.eliminated.includes(opt.name)
  );

  if (remaining.length === 0) {
    return res.status(400).json({
      error: "All options have been eliminated. Reset the wheel to spin again.",
    });
  }

  // Weighted random pick from remaining options
  const totalWeight = remaining.reduce((sum, opt) => sum + (opt.weight || 1), 0);
  let random = Math.random() * totalWeight;
  let winner = remaining[0];

  for (const opt of remaining) {
    random -= opt.weight || 1;
    if (random <= 0) {
      winner = opt;
      break;
    }
  }

  list.eliminated.push(winner.name);
  const spinRecord = {
    winner: winner.name,
    spunAt: new Date().toISOString(),
  };
  list.history.push(spinRecord);
  saveLists(lists);

  res.status(200).json({
    message: "Wheel spun successfully!",
    winner: winner.name,
    eliminated: list.eliminated,
    remainingCount: remaining.length - 1,
    history: list.history,
  });
}

// POST /api/lists/:id/reset — Restore all eliminated options back onto the wheel
function resetList(req, res) {
  const lists = readLists();
  const id = Number(req.params.id);
  const list = lists.find((item) => item.id === id);

  if (!list) {
    return res.status(404).json({ error: `List with id ${id} not found.` });
  }

  list.eliminated = [];
  saveLists(lists);

  res.status(200).json({
    message: "Wheel reset successfully!",
    data: list,
  });
}

module.exports = {
  getAllLists,
  createList,
  updateList,
  deleteList,
  spinList,
  resetList,
};
