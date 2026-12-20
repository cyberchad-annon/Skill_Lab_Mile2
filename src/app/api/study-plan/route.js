import { NextResponse } from "next/server";

function formatTime(totalMinutes) {
  const minsInDay = ((totalMinutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(minsInDay / 60);
  const m = minsInDay % 60;
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

function parseStartMinutes(startTime) {
  if (!startTime || !startTime.includes(":")) return 18 * 60;
  const [h, m] = startTime.split(":").map(Number);
  return (isNaN(h) ? 18 : h) * 60 + (isNaN(m) ? 0 : m);
}

function buildYouTubeUrl(title, course) {
  const q = encodeURIComponent(`${title.split(":")[0]} ${course} easy explanation tutorial`);
  return `https://www.youtube.com/results?search_query=${q}`;
}

function getCheatSheet(task) {
  const text = `${task.title} ${task.course} ${task.notes || ""}`.toLowerCase();

  if (text.includes("eigen") || text.includes("svd") || text.includes("qr") || text.includes("lu")) {
    return {
      synopsis:
        "Break big matrices into smaller, easier pieces. Eigenvalues tell you how much a vector stretches, while LU/QR/SVD split a matrix so solving equations becomes faster.",
      formulas: [
        "Eigenvalues: det(A - λI) = 0",
        "Eigenvector: (A - λI)x = 0",
        "LU Decomposition: A = L × U (Lower × Upper triangle)",
        "SVD: A = U Σ Vᵀ",
      ],
    };
  }

  if (text.includes("gradient") || text.includes("newton") || text.includes("kkt") || text.includes("optimization") || text.includes("lagrange")) {
    return {
      synopsis:
        "Optimization is about finding the lowest (best) point on a curve—like walking downhill step by step until the slope is zero.",
      formulas: [
        "Gradient Descent: x_new = x_old - α · ∇f(x)",
        "Newton's Method: x_new = x_old - f'(x) / f''(x)",
        "Lagrange: L(x, λ) = f(x) + λ · g(x)",
        "KKT Stationarity: ∇f(x) + λ∇g(x) = 0, λ ≥ 0",
      ],
    };
  }

  if (text.includes("tree") || text.includes("bst") || text.includes("avl") || text.includes("dsa")) {
    return {
      synopsis:
        "A tree stores data in parent-child order. In a BST, left values are smaller and right values are larger. AVL trees stay balanced so searching never gets slow.",
      formulas: [
        "Inorder (L → Root → R): gives sorted order in a BST",
        "Preorder: Root → L → R | Postorder: L → R → Root",
        "Balance Factor (AVL) = height(Left) - height(Right) ∈ {-1, 0, +1}",
        "Search/Insert Time: O(log n) balanced, O(n) skewed",
      ],
    };
  }

  if (text.includes("pipelin") || text.includes("hazard") || text.includes("booth") || text.includes("cpi") || text.includes("mips")) {
    return {
      synopsis:
        "Pipelining works like an assembly line: while one instruction executes, the next is being decoded and another is fetched—finishing more work per second.",
      formulas: [
        "CPU Time = (Instructions × CPI) / Clock Rate",
        "MIPS = Clock Rate / (CPI × 10⁶)",
        "Pipeline Speedup = k / (1 + stalls)  (for k stages)",
        "3 Hazards: Structural, Data, Control (branches)",
      ],
    };
  }

  if (text.includes("dma") || text.includes("i/o") || text.includes("multicore") || text.includes("gpu") || text.includes("flynn")) {
    return {
      synopsis:
        "DMA lets devices talk directly to memory so the CPU isn't wasted copying data byte by byte. GPUs run thousands of small tasks in parallel.",
      formulas: [
        "Flynn's 4 Types: SISD, SIMD, MISD, MIMD",
        "Programmed I/O: CPU polls status repeatedly (slow)",
        "Interrupt I/O: Device notifies CPU when ready",
        "DMA: Transfers whole blocks directly to RAM",
      ],
    };
  }

  if (text.includes("mux") || text.includes("decoder") || text.includes("pla") || text.includes("pal") || text.includes("vhdl") || text.includes("combinational")) {
    return {
      synopsis:
        "A Multiplexer (Mux) chooses 1 input out of many to send to the output. A Decoder turns a binary number into one active output line.",
      formulas: [
        "n-to-1 Mux needs s select lines where 2ˢ = n",
        "n-to-2ⁿ Decoder activates 1 output per input code",
        "PLA: Programmable AND + Programmable OR",
        "PAL: Programmable AND + Fixed OR",
      ],
    };
  }

  if (text.includes("adder") || text.includes("number") || text.includes("multiplication") || text.includes("signed")) {
    return {
      synopsis:
        "Computers subtract using 2's complement addition. Fast adders (Carry Look-Ahead) pre-calculate carries so you don't wait bit by bit.",
      formulas: [
        "2's Complement = (Invert all bits) + 1",
        "Carry Generate: Gᵢ = Aᵢ · Bᵢ",
        "Carry Propagate: Pᵢ = Aᵢ ⊕ Bᵢ",
        "Next Carry: Cᵢ₊₁ = Gᵢ + Pᵢ · Cᵢ",
      ],
    };
  }

  if (text.includes("inheritance") || text.includes("polymorphism") || text.includes("exception") || text.includes("java") || text.includes("abstract")) {
    return {
      synopsis:
        "Inheritance lets a child class reuse a parent's code. Exception handling (try/catch) stops your program from crashing when an error happens.",
      formulas: [
        "Inheritance: class Child extends Parent { }",
        "Runtime Polymorphism: Parent p = new Child();",
        "Try-Catch: try { risky } catch(Exception e) { fix } finally { cleanup }",
        "Custom Exception: class MyErr extends Exception { }",
      ],
    };
  }

  return {
    synopsis: `Focus on the core definition, one simple worked example, and the most common exam question for "${task.title}".`,
    formulas: [
      "Step 1: Write the definition in 2 simple lines",
      "Step 2: Draw a quick diagram or flow chart",
      "Step 3: Solve 1 easy example before trying hard ones",
    ],
  };
}

function suggestTechnique(task) {
  const text = `${task.title} ${task.course} ${task.notes || ""}`.toLowerCase();
  if (text.includes("math") || text.includes("eigen") || text.includes("optimization") || text.includes("gradient")) {
    return "Worked Problems";
  }
  if (text.includes("dsa") || text.includes("java") || text.includes("tree") || text.includes("code") || text.includes("exception")) {
    return "Active Coding";
  }
  if (text.includes("pipeline") || text.includes("logic") || text.includes("mux") || text.includes("vhdl") || text.includes("dma")) {
    return "Diagram + Recall";
  }
  return "Active Recall";
}

function buildSubtasks(task, technique, minutes) {
  const shortTitle = task.title.split(":")[0];
  if (technique === "Worked Problems") {
    return [
      `Read the formula sheet above for ${shortTitle} (10m)`,
      `Watch the YouTube tutorial if confused, then solve 2 easy problems (${Math.max(15, minutes - 20)}m)`,
      "Close notes and rewrite the main formulas once (10m)",
    ];
  }
  if (technique === "Active Coding") {
    return [
      `Read the synopsis & dry-run 1 tiny example for ${shortTitle} (10m)`,
      `Write or trace a simple program (${Math.max(15, minutes - 20)}m)`,
      "Note 2 common mistakes to avoid in the exam (10m)",
    ];
  }
  return [
    `Read the quick synopsis above for ${shortTitle} (10m)`,
    `Watch the YouTube video & sketch 1 diagram (${Math.max(15, minutes - 20)}m)`,
    "Explain the concept aloud in 3 simple sentences (10m)",
  ];
}

function shuffleWithSeed(arr, seed) {
  const copy = [...arr];
  let s = seed || Date.now();
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildFallbackPlan(
  tasks,
  availableHours,
  focusGoal = "",
  startTime = "18:00",
  energy = "Medium",
  excludeTaskIds = [],
  rotationSeed = 1
) {
  const pendingAll = tasks.filter((t) => t.status !== "Completed");
  const goalWords = focusGoal
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  const matchesGoal = (task) => {
    if (goalWords.length === 0) return false;
    const hay = `${task.title} ${task.course} ${task.notes || ""}`.toLowerCase();
    return goalWords.some((word) => hay.includes(word));
  };

  // Prioritize unseen tasks so every regenerate gives DIFFERENT subjects
  let unseen = pendingAll.filter((t) => !excludeTaskIds.includes(t.id));
  const cycled = unseen.length === 0;
  if (cycled) {
    unseen = pendingAll;
  }

  // Shuffle to ensure fresh variety, while keeping goal matches first
  const shuffled = shuffleWithSeed(unseen, rotationSeed);
  const goalMatched = shuffled.filter(matchesGoal);
  const others = shuffled.filter((t) => !matchesGoal(t));

  // Try to diversify subjects so back-to-back blocks are different courses
  const diversified = [];
  const usedCourses = new Set();
  const orderedPool = [...goalMatched, ...others];

  for (const task of orderedPool) {
    if (!usedCourses.has(task.course)) {
      diversified.push(task);
      usedCourses.add(task.course);
    }
  }
  for (const task of orderedPool) {
    if (!diversified.includes(task)) diversified.push(task);
  }

  const totalMinutes = Math.max(30, Math.round((Number(availableHours) || 2) * 60));
  let remaining = totalMinutes;
  let cursor = parseStartMinutes(startTime);
  const maxBlock = energy === "High" ? 60 : energy === "Low" ? 40 : 50;
  const breakMins = energy === "Low" ? 15 : 10;
  const blocks = [];

  for (const task of diversified) {
    if (remaining < 20) break;
    const estMins = Math.round((Number(task.estimatedHours) || 1) * 60);
    const blockMins = Math.min(estMins, maxBlock, remaining);
    const startLabel = formatTime(cursor);
    const endLabel = formatTime(cursor + blockMins);
    const technique = suggestTechnique(task);
    const cheat = getCheatSheet(task);

    blocks.push({
      id: task.id || `block-${blocks.length + 1}`,
      timeSlot: `${startLabel} – ${endLabel}`,
      taskTitle: task.title,
      course: task.course,
      priority: task.priority,
      durationMinutes: blockMins,
      allocatedHours: Number((blockMins / 60).toFixed(2)),
      dueDate: task.dueDate,
      technique,
      synopsis: cheat.synopsis,
      formulas: cheat.formulas,
      youtubeUrl: buildYouTubeUrl(task.title, task.course),
      subtasks: buildSubtasks(task, technique, blockMins),
      breakAfter: remaining - blockMins >= 25 ? breakMins : 0,
      reason: matchesGoal(task)
        ? `Matches your focus goal ("${focusGoal}")`
        : `Fresh rotation · ${task.course}`,
    });

    remaining -= blockMins;
    cursor += blockMins;
    if (remaining >= breakMins + 20) {
      remaining -= breakMins;
      cursor += breakMins;
    }
  }

  return {
    source: "Smart Coach (Fallback — add OPENAI_API_KEY in .env.local for live AI)",
    cycled,
    summary:
      blocks.length > 0
        ? `Picked ${blocks.length} different subject(s) starting at ${formatTime(parseStartMinutes(startTime))} with easy synopses, formula sheets, and video links.`
        : "You have no pending tasks to schedule right now!",
    blocks,
    tips: [
      "Struggling? Watch the YouTube link for 10 minutes first before reading any textbook.",
      "Tap 'Generate Again' anytime to rotate to a completely different set of subjects.",
      "Write down the formula sheet items on paper once to lock them into memory.",
    ],
  };
}

export async function POST(request) {
  try {
    const {
      tasks = [],
      availableHours = 2,
      focusGoal = "",
      startTime = "18:00",
      energy = "Medium",
      excludeTaskIds = [],
      rotationSeed = Date.now(),
    } = await request.json();

    const apiKey = process.env.OPENAI_API_KEY;
    const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

    if (!apiKey || apiKey === "your_openai_api_key_here") {
      return NextResponse.json(
        buildFallbackPlan(
          tasks,
          availableHours,
          focusGoal,
          startTime,
          energy,
          excludeTaskIds,
          rotationSeed
        ),
        { status: 200 }
      );
    }

    const pendingAll = tasks.filter((t) => t.status !== "Completed");
    const freshPool = pendingAll.filter((t) => !excludeTaskIds.includes(t.id));
    const pool = freshPool.length > 0 ? freshPool : pendingAll;

    const prompt = `You are CampusFlow, a friendly tutor who explains engineering topics simply for beginners and struggling students.
Create a study plan starting at ${startTime} for ${availableHours} hours (energy: ${energy}, goal: "${focusGoal || "Balanced exam prep"}").
Pick DIFFERENT subjects from the pool below (avoid repeating previously shown tasks).

For EACH block include:
- A super simple 1–2 sentence "synopsis" a beginner can instantly understand
- 3–4 short "formulas" (key equations, rules, or syntax)
- 3 concrete beginner-friendly "subtasks"

Return ONLY valid JSON with this exact shape:
{
  "summary": "short encouraging strategy",
  "blocks": [
    {
      "id": "task id from input",
      "timeSlot": "6:00 PM – 6:50 PM",
      "taskTitle": "exact task title",
      "course": "course name",
      "priority": "High|Medium|Low",
      "durationMinutes": 50,
      "allocatedHours": 0.83,
      "dueDate": "YYYY-MM-DD",
      "technique": "Worked Problems|Active Coding|Diagram + Recall|Active Recall",
      "synopsis": "simple easy-to-understand summary",
      "formulas": ["formula 1", "formula 2", "formula 3"],
      "subtasks": ["step 1", "step 2", "step 3"],
      "breakAfter": 10,
      "reason": "why this goes here"
    }
  ],
  "tips": ["tip 1", "tip 2", "tip 3"]
}

Candidate Tasks: ${JSON.stringify(pool)}`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content: "Return strictly valid JSON with no markdown code fences.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      return NextResponse.json(
        buildFallbackPlan(
          tasks,
          availableHours,
          focusGoal,
          startTime,
          energy,
          excludeTaskIds,
          rotationSeed
        ),
        { status: 200 }
      );
    }

    const data = await response.json();
    const raw = (data?.choices?.[0]?.message?.content || "{}")
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    const parsed = JSON.parse(raw);

    const blocksWithLinks = (Array.isArray(parsed.blocks) ? parsed.blocks : []).map((b) => ({
      ...b,
      youtubeUrl: buildYouTubeUrl(b.taskTitle || "", b.course || ""),
    }));

    return NextResponse.json(
      {
        source: `OpenAI (${model})`,
        cycled: freshPool.length === 0,
        summary: parsed.summary || "Here is your fresh beginner-friendly study plan.",
        blocks: blocksWithLinks,
        tips: Array.isArray(parsed.tips) ? parsed.tips : [],
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to generate study plan right now." },
      { status: 500 }
    );
  }
}
