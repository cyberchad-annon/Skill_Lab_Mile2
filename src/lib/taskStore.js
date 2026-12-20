const initialTasks = [
  {
    id: "task-1",
    title: "Matrix Algebra: Eigenvalues, LU, SVD & QR Decomposition",
    course: "Computational Mathematics and Optimization",
    dueDate: new Date(Date.now() + 86400000 * 1).toISOString().split("T")[0],
    priority: "High",
    status: "Todo",
    estimatedHours: 2,
    notes: "Module 2: Orthogonal matrix, Cholesky, LU, SVD, and QR decomposition.",
    createdAt: new Date().toISOString(),
  },
  {
    id: "task-2",
    title: "Optimization: Gradient Descent, Newton's Method & KKT",
    course: "Computational Mathematics and Optimization",
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0],
    priority: "Medium",
    status: "Todo",
    estimatedHours: 1.5,
    notes: "Module 3: Lagrange Multipliers, Convex Optimization, Kuhn-Tucker conditions.",
    createdAt: new Date().toISOString(),
  },
  {
    id: "task-3",
    title: "Trees, BST, AVL Trees & Expression Evaluation",
    course: "Data Structures and Applications",
    dueDate: new Date(Date.now() + 86400000 * 1).toISOString().split("T")[0],
    priority: "High",
    status: "In Progress",
    estimatedHours: 2,
    notes: "Module 3: Binary tree traversals, threaded binary trees, BST insertion/deletion, AVL.",
    createdAt: new Date().toISOString(),
  },
  {
    id: "task-4",
    title: "Pipelining, Hazards, Booth's Algorithm & Performance Metrics",
    course: "Computer Organization and Architecture",
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0],
    priority: "High",
    status: "Todo",
    estimatedHours: 2,
    notes: "Module 2: Look-ahead carry adders, CPI/MIPS/FLOPS, pipeline stages & hazards.",
    createdAt: new Date().toISOString(),
  },
  {
    id: "task-5",
    title: "I/O Interface, DMA, Multicore, GPUs & TPUs",
    course: "Computer Organization and Architecture",
    dueDate: new Date(Date.now() + 86400000 * 4).toISOString().split("T")[0],
    priority: "Medium",
    status: "Todo",
    estimatedHours: 1.5,
    notes: "Module 4: Programmed/Interrupt I/O, Flynn's classification, shared/distributed memory.",
    createdAt: new Date().toISOString(),
  },
  {
    id: "task-6",
    title: "Combinational Logic: Mux, Decoders, PLA, PAL & VHDL",
    course: "Digital Logic Design",
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0],
    priority: "Medium",
    status: "Todo",
    estimatedHours: 1.5,
    notes: "Module 2: Encoders, PLA/PAL, and VHDL models for multiplexers.",
    createdAt: new Date().toISOString(),
  },
  {
    id: "task-7",
    title: "Number Representations, Fast Adders & Multiplication",
    course: "Digital Logic Design",
    dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split("T")[0],
    priority: "Low",
    status: "Todo",
    estimatedHours: 1,
    notes: "Module 4: Unsigned/signed addition & subtraction, fast adders, binary multiplication.",
    createdAt: new Date().toISOString(),
  },
  {
    id: "task-8",
    title: "Inheritance, Polymorphism, Abstract Classes & Exceptions",
    course: "Object Oriented Programming Using Java",
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0],
    priority: "High",
    status: "Todo",
    estimatedHours: 2,
    notes: "Modules 3 & 4: Dynamic method dispatch, try/catch/finally, throw/throws, custom exceptions.",
    createdAt: new Date().toISOString(),
  },
];

if (!globalThis.__campusFlowTasks) {
  globalThis.__campusFlowTasks = initialTasks;
}

export function getTasks() {
  return globalThis.__campusFlowTasks;
}

export function addTask(data) {
  const newTask = {
    id: `task-${Date.now()}`,
    title: data.title.trim(),
    course: data.course.trim(),
    dueDate: data.dueDate,
    priority: data.priority || "Medium",
    status: data.status || "Todo",
    estimatedHours: Number(data.estimatedHours) || 1,
    notes: (data.notes || "").trim(),
    createdAt: new Date().toISOString(),
  };
  globalThis.__campusFlowTasks = [newTask, ...globalThis.__campusFlowTasks];
  return newTask;
}

export function updateTask(id, updates) {
  const index = globalThis.__campusFlowTasks.findIndex((t) => t.id === id);
  if (index === -1) return null;

  const updated = {
    ...globalThis.__campusFlowTasks[index],
    ...updates,
    estimatedHours:
      updates.estimatedHours !== undefined
        ? Number(updates.estimatedHours)
        : globalThis.__campusFlowTasks[index].estimatedHours,
  };
  globalThis.__campusFlowTasks[index] = updated;
  return updated;
}

export function deleteTask(id) {
  const exists = globalThis.__campusFlowTasks.some((t) => t.id === id);
  if (!exists) return false;
  globalThis.__campusFlowTasks = globalThis.__campusFlowTasks.filter(
    (t) => t.id !== id
  );
  return true;
}
