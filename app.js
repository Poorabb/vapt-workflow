(() => {
  "use strict";

  const STORAGE_KEY = "vapt-workflow-tree-v1";
  const WELCOME_KEY = "vapt-workflow-hide-welcome";
  const STATUS_CYCLE = ["none", "yellow", "green", "red"];
  const STATUS_LABELS = {
    none: "Default",
    yellow: "Testing",
    green: "Tested",
    red: "Vulnerability found"
  };
  const CODE_PATTERN = /^(\/|GET |POST |PUT |DELETE |PATCH )/;

  // DOM refs
  const viewport = document.getElementById("viewport");
  const stage = document.getElementById("stage");
  const svgEl = document.getElementById("connectors");
  const nodesEl = document.getElementById("nodes");
  const targetInput = document.getElementById("target-input");
  const searchInput = document.getElementById("search-input");
  const countYellowEl = document.getElementById("count-yellow");
  const countGreenEl = document.getElementById("count-green");
  const countRedEl = document.getElementById("count-red");
  const countTotalEl = document.getElementById("count-total");
  const zoomReadoutEl = document.getElementById("zoom-readout");
  const toastEl = document.getElementById("toast");

  // Drawer refs
  const drawer = document.getElementById("drawer");
  const drawerBreadcrumb = document.getElementById("drawer-breadcrumb");
  const drawerTitle = document.getElementById("drawer-title");
  const drawerSubtitle = document.getElementById("drawer-subtitle");
  const drawerSummaryWrap = document.getElementById("drawer-summary-wrap");
  const drawerSummary = document.getElementById("drawer-summary");
  const drawerHowtoWrap = document.getElementById("drawer-howto-wrap");
  const drawerHowto = document.getElementById("drawer-howto");
  const drawerOutputWrap = document.getElementById("drawer-output-wrap");
  const drawerOutput = document.getElementById("drawer-output");
  const drawerCodeWrap = document.getElementById("drawer-code-wrap");
  const drawerCodeTitle = document.getElementById("drawer-code-title");
  const drawerCode = document.getElementById("drawer-code");
  const drawerCopyCode = document.getElementById("drawer-copy-code");
  const drawerRemediationWrap = document.getElementById("drawer-remediation-wrap");
  const drawerRemediation = document.getElementById("drawer-remediation");
  const drawerTableWrap = document.getElementById("drawer-table-wrap");
  const drawerTableTitle = document.getElementById("drawer-table-title");
  const drawerTable = document.getElementById("drawer-table");
  const drawerRefsWrap = document.getElementById("drawer-refs-wrap");
  const drawerRefs = document.getElementById("drawer-refs");
  const drawerNote = document.getElementById("drawer-note");

  // Export modal refs
  const exportModal = document.getElementById("export-modal");
  const exportPreview = document.getElementById("export-preview");

  // Welcome modal refs
  const welcomeModal = document.getElementById("welcome-modal");
  const welcomeDontShow = document.getElementById("welcome-dont-show");

  // Tree indexing
  const root = window.VAPT_TREE_DATA;
  const nodeMap = new Map();
  const parentMap = new Map();
  const allNodes = [];

  function indexTree(node, parent = null, depth = 0) {
    node._depth = depth;
    nodeMap.set(node.id, node);
    parentMap.set(node.id, parent);
    allNodes.push(node);
    if (Array.isArray(node.children)) {
      node.children.forEach((child) => indexTree(child, node, depth + 1));
    }
  }
  indexTree(root);

  // Persisted state
  function defaultState() {
    return {
      target: "",
      theme: "dark",
      statuses: {}, // nodeId -> 'yellow' | 'green' | 'red'
      expanded: {}, // nodeId -> true (starts collapsed at root "VAPT")
      notes: {} // nodeId -> string
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        target: typeof parsed.target === "string" ? parsed.target : "",
        theme: parsed.theme === "light" ? "light" : "dark",
        statuses: parsed.statuses && typeof parsed.statuses === "object" ? parsed.statuses : {},
        expanded: parsed.expanded && typeof parsed.expanded === "object" ? parsed.expanded : {},
        notes: parsed.notes && typeof parsed.notes === "object" ? parsed.notes : {}
      };
    } catch {
      return defaultState();
    }
  }

  const state = loadState();
  let saveTimer = null;
  function saveState() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Ignore storage quota errors
      }
    }, 80);
  }

  // Ephemeral UI state
  let activeDrawerId = null;
  let searchQuery = "";
  let statusFilter = null; // 'yellow' | 'green' | 'red' | null
  let newlyExpandedParentId = null;
  let clickTimer = null;

  // Pan & zoom state
  const view = {
    x: 0,
    y: 0,
    scale: 1,
    dragging: false,
    startX: 0,
    startY: 0,
    moved: false
  };

  // Text width measurement cache for clean non-overlapping horizontal spacing
  const measureCanvas = document.createElement("canvas");
  const measureCtx = measureCanvas.getContext("2d");

  function estimateNodeWidth(node) {
    const isCode = CODE_PATTERN.test(node.label);
    const fontFamily = isCode
      ? 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
      : 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
    let font = `400 12.75px ${fontFamily}`;
    if (node._depth === 0) font = `700 26px ${fontFamily}`;
    else if (node._depth === 1) font = `600 15px ${fontFamily}`;
    else if (node._depth === 2) font = `500 13.5px ${fontFamily}`;
    if (isCode) font = `400 12px ${fontFamily}`;

    measureCtx.font = font;
    return Math.ceil(measureCtx.measureText(node.label).width);
  }

  // Tidy horizontal tree layout (dynamic column X per depth or per parent width)
  const LEVEL_GAP = 64;
  const ROW_STEP_DEFAULT = 28;
  const ROW_STEP_DEPTH1 = 36;
  const SUBTREE_GAP = 14;
  const PAD_X = 60;
  const PAD_Y = 60;

  function computeLayout() {
    const visible = [];
    const widths = new Map();
    const pos = new Map(); // id -> { x, y }

    function isExpanded(node) {
      return Boolean(state.expanded[node.id]) && Array.isArray(node.children) && node.children.length > 0;
    }

    function rowStepFor(node) {
      if (node._depth === 1) return ROW_STEP_DEPTH1;
      return ROW_STEP_DEFAULT;
    }

    // First assign relative X positions based on parent right edge + LEVEL_GAP
    function assignX(node, x) {
      const w = estimateNodeWidth(node);
      widths.set(node.id, w);
      pos.set(node.id, { x, y: 0 });
      visible.push(node);
      if (isExpanded(node)) {
        const childX = x + w + LEVEL_GAP;
        node.children.forEach((child) => assignX(child, childX));
      }
    }
    assignX(root, PAD_X);

    // Then compute tidy Y coordinates using leaf cursor with subtree spacing
    let cursorY = PAD_Y;
    function assignY(node) {
      const expanded = isExpanded(node);
      if (!expanded) {
        const step = rowStepFor(node);
        const y = cursorY + step / 2;
        pos.get(node.id).y = y;
        cursorY += step;
        return { minY: y, maxY: y };
      }

      const startCursor = cursorY;
      let firstChildY = 0;
      let lastChildY = 0;

      node.children.forEach((child, idx) => {
        if (idx > 0 && (state.expanded[node.children[idx - 1].id] || state.expanded[child.id])) {
          cursorY += SUBTREE_GAP;
        }
        assignY(child);
        const cy = pos.get(child.id).y;
        if (idx === 0) firstChildY = cy;
        if (idx === node.children.length - 1) lastChildY = cy;
      });

      const midY = (firstChildY + lastChildY) / 2;
      pos.get(node.id).y = midY;
      return { minY: startCursor, maxY: cursorY };
    }
    assignY(root);

    let maxX = 0;
    let maxY = 0;
    visible.forEach((n) => {
      const p = pos.get(n.id);
      const w = widths.get(n.id);
      if (p.x + w > maxX) maxX = p.x + w;
      if (p.y > maxY) maxY = p.y;
    });

    return {
      visible,
      widths,
      pos,
      totalWidth: maxX + PAD_X + 80,
      totalHeight: maxY + PAD_Y
    };
  }

  function getStatus(id) {
    return state.statuses[id] || "none";
  }

  function setStatus(id, status) {
    if (!status || status === "none") {
      delete state.statuses[id];
    } else {
      state.statuses[id] = status;
    }
    saveState();
    updateCounts();
  }

  function cycleStatus(id) {
    const current = getStatus(id);
    const next = STATUS_CYCLE[(STATUS_CYCLE.indexOf(current) + 1) % STATUS_CYCLE.length];
    setStatus(id, next);
    return next;
  }

  function updateCounts() {
    let yellow = 0;
    let green = 0;
    let red = 0;
    for (const node of allNodes) {
      const s = state.statuses[node.id];
      if (s === "yellow") yellow++;
      else if (s === "green") green++;
      else if (s === "red") red++;
    }
    countYellowEl.textContent = yellow;
    countGreenEl.textContent = green;
    countRedEl.textContent = red;
    countTotalEl.textContent = `${allNodes.length} total`;
  }

  function isSearchMatch(node) {
    if (!searchQuery) return false;
    const q = searchQuery.toLowerCase();
    if (node.label.toLowerCase().includes(q)) return true;
    if (node.subtitle && node.subtitle.toLowerCase().includes(q)) return true;
    if (node.meta?.summary && node.meta.summary.toLowerCase().includes(q)) return true;
    if (node.meta?.code && node.meta.code.toLowerCase().includes(q)) return true;
    if (node.meta?.remediation && node.meta.remediation.toLowerCase().includes(q)) return true;
    if (Array.isArray(node.meta?.howTo) && node.meta.howTo.some((h) => h.toLowerCase().includes(q))) return true;
    if (state.notes[node.id] && state.notes[node.id].toLowerCase().includes(q)) return true;
    return false;
  }

  function hasMatchingDescendant(node) {
    if (!searchQuery || !Array.isArray(node.children)) return false;
    for (const child of node.children) {
      if (isSearchMatch(child) || hasMatchingDescendant(child)) return true;
    }
    return false;
  }

  function isAncestorOfNewlyExpanded(node) {
    return newlyExpandedParentId && parentMap.get(node.id)?.id === newlyExpandedParentId;
  }

  function render() {
    const layout = computeLayout();
    const { visible, widths, pos, totalWidth, totalHeight } = layout;

    stage.style.width = `${totalWidth}px`;
    stage.style.height = `${totalHeight}px`;
    svgEl.setAttribute("width", totalWidth);
    svgEl.setAttribute("height", totalHeight);
    svgEl.setAttribute("viewBox", `0 0 ${totalWidth} ${totalHeight}`);

    // Compute search matches set for clean dimming
    const matchedIds = new Set();
    if (searchQuery) {
      visible.forEach((n) => {
        if (isSearchMatch(n)) matchedIds.add(n.id);
      });
    }

    // Build SVG connector paths
    const svgFrag = document.createDocumentFragment();
    visible.forEach((node) => {
      if (!state.expanded[node.id] || !Array.isArray(node.children)) return;
      const pPos = pos.get(node.id);
      const pWidth = widths.get(node.id);
      const x1 = pPos.x + pWidth + 12;
      const y1 = pPos.y;

      node.children.forEach((child) => {
        const cPos = pos.get(child.id);
        if (!cPos) return;
        const x2 = cPos.x - 10;
        const y2 = cPos.y;
        const cpOffset = Math.max(24, (x2 - x1) * 0.52);

        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        const d = `M ${x1} ${y1} C ${x1 + cpOffset} ${y1}, ${x2 - cpOffset} ${y2}, ${x2} ${y2}`;
        path.setAttribute("d", d);

        const childStatus = getStatus(child.id);
        const classes = ["conn-path"];
        if (childStatus !== "none") classes.push(`status-${childStatus}`);

        const isDimmedByFilter = statusFilter && childStatus !== statusFilter && getStatus(node.id) !== statusFilter;
        const isDimmedBySearch =
          searchQuery && !matchedIds.has(child.id) && !hasMatchingDescendant(child) && !matchedIds.has(node.id);

        if (isDimmedByFilter || isDimmedBySearch) {
          classes.push("dimmed");
        } else if (searchQuery && (matchedIds.has(child.id) || hasMatchingDescendant(child))) {
          classes.push("search-hit");
        }

        if (node.id === newlyExpandedParentId) {
          classes.push("enter");
        }

        path.setAttribute("class", classes.join(" "));
        if (node.id === newlyExpandedParentId) {
          const approxLen = Math.hypot(x2 - x1, y2 - y1) * 1.25;
          path.style.setProperty("--len", `${approxLen}px`);
          path.style.strokeDasharray = `${approxLen}`;
        }
        svgFrag.appendChild(path);
      });
    });

    svgEl.innerHTML = "";
    svgEl.appendChild(svgFrag);

    // Build plain-text HTML nodes (zero circles, zero borders, zero pills)
    const nodesFrag = document.createDocumentFragment();
    visible.forEach((node) => {
      const p = pos.get(node.id);
      const status = getStatus(node.id);
      const hasChildren = Array.isArray(node.children) && node.children.length > 0;
      const expanded = Boolean(state.expanded[node.id]) && hasChildren;
      const hasNote = Boolean(state.notes[node.id] && state.notes[node.id].trim());

      const wrap = document.createElement("div");
      const wrapClasses = ["tree-node", `depth-${Math.min(node._depth, 4)}`];
      if (status !== "none") wrapClasses.push(`status-${status}`);
      if (CODE_PATTERN.test(node.label)) wrapClasses.push("is-code");
      if (activeDrawerId === node.id) wrapClasses.push("drawer-open");

      const dimmedByFilter = statusFilter && status !== statusFilter;
      const dimmedBySearch = searchQuery && !matchedIds.has(node.id) && !hasMatchingDescendant(node);
      if (dimmedByFilter || dimmedBySearch) wrapClasses.push("dimmed");
      if (searchQuery && matchedIds.has(node.id)) wrapClasses.push("search-match");

      if (isAncestorOfNewlyExpanded(node)) {
        wrapClasses.push("enter");
      }

      wrap.className = wrapClasses.join(" ");
      wrap.style.left = `${p.x}px`;
      wrap.style.top = `${p.y}px`;
      wrap.setAttribute("role", "treeitem");
      wrap.setAttribute("aria-level", String(node._depth + 1));
      if (hasChildren) wrap.setAttribute("aria-expanded", String(expanded));
      wrap.dataset.id = node.id;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "node-text";
      btn.textContent = node.label;
      btn.title = hasChildren
        ? expanded
          ? "Click: cycle testing / tested / vulnerability found · Double-click: collapse · Right-click: details"
          : "Click: expand & mark testing · Right-click: details"
        : "Click: cycle testing / tested / vulnerability found · Right-click: details";

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (clickTimer) {
          clearTimeout(clickTimer);
          clickTimer = null;
        }
        clickTimer = setTimeout(() => {
          clickTimer = null;
          handleNodeClick(node, e);
        }, 170);
      });

      btn.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        if (clickTimer) {
          clearTimeout(clickTimer);
          clickTimer = null;
        }
        if (hasChildren) {
          toggleCollapseOnly(node);
        } else {
          openDrawer(node.id);
        }
      });

      btn.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        e.stopPropagation();
        openDrawer(node.id);
      });

      wrap.appendChild(btn);

      // Persistent subtle note marker only if user actually wrote a note
      if (hasNote) {
        const noteMark = document.createElement("span");
        noteMark.className = "node-note-mark";
        noteMark.textContent = "*";
        noteMark.title = "Has personal notes — click to open";
        noteMark.addEventListener("click", (e) => {
          e.stopPropagation();
          openDrawer(node.id);
        });
        wrap.appendChild(noteMark);
      }

      // Hover-only plain text controls (keeps resting tree 100% pure text)
      const actions = document.createElement("span");
      actions.className = "node-actions";

      if (hasChildren && expanded) {
        const colBtn = document.createElement("button");
        colBtn.type = "button";
        colBtn.className = "node-action-btn";
        colBtn.textContent = "hide";
        colBtn.title = "Collapse branch";
        colBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          toggleCollapseOnly(node);
        });
        actions.appendChild(colBtn);
      }

      const infoBtn = document.createElement("button");
      infoBtn.type = "button";
      infoBtn.className = "node-action-btn";
      infoBtn.textContent = "info";
      infoBtn.title = "Open methodology notes & tables";
      infoBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openDrawer(node.id);
      });
      actions.appendChild(infoBtn);

      wrap.appendChild(actions);
      nodesFrag.appendChild(wrap);
    });

    nodesEl.innerHTML = "";
    nodesEl.appendChild(nodesFrag);

    // Clear one-shot entrance trigger after paint
    newlyExpandedParentId = null;

    if (activeDrawerId) {
      syncDrawerStatusUI(activeDrawerId);
    }

    return layout;
  }

  function handleNodeClick(node, event) {
    if (event.ctrlKey || event.metaKey) {
      openDrawer(node.id);
      return;
    }

    const hasChildren = Array.isArray(node.children) && node.children.length > 0;
    const wasExpanded = Boolean(state.expanded[node.id]);

    if (hasChildren && !wasExpanded) {
      // First click on a collapsed branch: expand its children flowing out AND turn yellow if neutral
      state.expanded[node.id] = true;
      newlyExpandedParentId = node.id;
      if (getStatus(node.id) === "none") {
        setStatus(node.id, "yellow");
      } else {
        saveState();
      }
      const layout = render();
      ensureBranchComfortablyInView(node.id, layout);
    } else {
      // Already expanded (or leaf): cycle text color yellow -> green -> red -> default
      cycleStatus(node.id);
      render();
    }
  }

  function toggleCollapseOnly(node) {
    if (state.expanded[node.id]) {
      delete state.expanded[node.id];
      saveState();
      render();
    } else {
      state.expanded[node.id] = true;
      newlyExpandedParentId = node.id;
      saveState();
      const layout = render();
      ensureBranchComfortablyInView(node.id, layout);
    }
  }

  // Smooth pan / zoom helpers
  function applyViewTransform(animated = false) {
    stage.style.transition = animated ? "transform 0.36s cubic-bezier(0.22, 1, 0.36, 1)" : "none";
    stage.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
    zoomReadoutEl.textContent = `${Math.round(view.scale * 100)}%`;
  }

  function centerOnRoot(animated = false) {
    const layout = computeLayout();
    const rootPos = layout.pos.get(root.id);
    const rootW = layout.widths.get(root.id);
    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;
    view.scale = 1;
    // Place VAPT nicely left-of-center when expanded, or dead center when collapsed
    if (state.expanded[root.id]) {
      view.x = Math.max(40, Math.min(120, vw * 0.08)) - rootPos.x;
      view.y = vh / 2 - rootPos.y;
    } else {
      view.x = vw / 2 - (rootPos.x + rootW / 2);
      view.y = vh / 2 - rootPos.y;
    }
    applyViewTransform(animated);
  }

  function fitToView(animated = true) {
    const layout = computeLayout();
    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;
    const pad = 48;
    const scaleX = (vw - pad * 2) / Math.max(1, layout.totalWidth - PAD_X);
    const scaleY = (vh - pad * 2) / Math.max(1, layout.totalHeight);
    view.scale = Math.max(0.28, Math.min(1.05, Math.min(scaleX, scaleY)));

    const contentW = layout.totalWidth * view.scale;
    const contentH = layout.totalHeight * view.scale;
    view.x = (vw - contentW) / 2;
    view.y = (vh - contentH) / 2;
    applyViewTransform(animated);
  }

  function ensureBranchComfortablyInView(parentId, layout) {
    const node = nodeMap.get(parentId);
    if (!node || !node.children || !node.children.length) return;

    const pPos = layout.pos.get(parentId);
    let minX = pPos.x;
    let maxX = pPos.x + layout.widths.get(parentId);
    let minY = pPos.y;
    let maxY = pPos.y;

    node.children.forEach((child) => {
      const cp = layout.pos.get(child.id);
      if (!cp) return;
      minX = Math.min(minX, cp.x);
      maxX = Math.max(maxX, cp.x + layout.widths.get(child.id));
      minY = Math.min(minY, cp.y - 24);
      maxY = Math.max(maxY, cp.y + 24);
    });

    const vw = viewport.clientWidth - (drawer.classList.contains("open") ? drawer.offsetWidth : 0);
    const vh = viewport.clientHeight;
    const margin = 48;

    const screenMinX = minX * view.scale + view.x;
    const screenMaxX = maxX * view.scale + view.x;
    const screenMinY = minY * view.scale + view.y;
    const screenMaxY = maxY * view.scale + view.y;

    // Gentle pan if newly revealed children fall outside viewport
    let dx = 0;
    let dy = 0;
    if (screenMaxX > vw - margin) {
      dx = vw - margin - screenMaxX;
    }
    if (screenMinX + dx < margin) {
      dx = margin - screenMinX;
    }
    if (screenMinY < margin && screenMaxY > vh - margin) {
      // Branch taller than screen: center vertically on parent
      dy = vh / 2 - (pPos.y * view.scale + view.y);
    } else if (screenMaxY > vh - margin) {
      dy = vh - margin - screenMaxY;
    } else if (screenMinY < margin) {
      dy = margin - screenMinY;
    }

    // If root just opened for the first time, center vertically on VAPT + 7 children nicely
    if (parentId === root.id) {
      fitToView(true);
      return;
    }

    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      view.x += dx;
      view.y += dy;
      applyViewTransform(true);
    }
  }

  // Pan interactions
  viewport.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".tree-node")) return;
    view.dragging = true;
    view.moved = false;
    view.startX = e.clientX - view.x;
    view.startY = e.clientY - view.y;
    viewport.classList.add("dragging");
    viewport.setPointerCapture(e.pointerId);
  });

  viewport.addEventListener("pointermove", (e) => {
    if (!view.dragging) return;
    const nx = e.clientX - view.startX;
    const ny = e.clientY - view.startY;
    if (Math.hypot(nx - view.x, ny - view.y) > 2) view.moved = true;
    view.x = nx;
    view.y = ny;
    applyViewTransform(false);
  });

  function endDrag() {
    if (!view.dragging) return;
    view.dragging = false;
    viewport.classList.remove("dragging");
  }
  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);

  // Zoom around pointer
  viewport.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const rect = viewport.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      const delta = -e.deltaY;
      const factor = delta > 0 ? 1.1 : 1 / 1.1;
      const nextScale = Math.max(0.22, Math.min(2.4, view.scale * factor));

      const worldX = (mx - view.x) / view.scale;
      const worldY = (my - view.y) / view.scale;

      view.scale = nextScale;
      view.x = mx - worldX * view.scale;
      view.y = my - worldY * view.scale;
      applyViewTransform(false);
    },
    { passive: false }
  );

  function zoomBy(factor) {
    const cx = viewport.clientWidth / 2;
    const cy = viewport.clientHeight / 2;
    const worldX = (cx - view.x) / view.scale;
    const worldY = (cy - view.y) / view.scale;
    view.scale = Math.max(0.22, Math.min(2.4, view.scale * factor));
    view.x = cx - worldX * view.scale;
    view.y = cy - worldY * view.scale;
    applyViewTransform(true);
  }

  // Drawer logic
  function getBreadcrumb(id) {
    const parts = [];
    let cur = parentMap.get(id);
    while (cur) {
      parts.unshift(cur.label);
      cur = parentMap.get(cur.id);
    }
    return parts.join(" / ");
  }

  function syncDrawerStatusUI(id) {
    const status = getStatus(id);
    drawerTitle.className = "drawer-title" + (status !== "none" ? ` status-${status}` : "");
    document.querySelectorAll(".sp-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.status === status);
    });
  }

  function openDrawer(id) {
    const node = nodeMap.get(id);
    if (!node) return;
    activeDrawerId = id;

    drawerBreadcrumb.textContent = getBreadcrumb(id) || "Root";
    drawerTitle.textContent = node.label;
    drawerSubtitle.textContent = node.subtitle || "";
    drawerSubtitle.hidden = !node.subtitle;

    const meta = node.meta || {};

    if (meta.summary) {
      drawerSummary.textContent = meta.summary;
      drawerSummaryWrap.hidden = false;
    } else {
      drawerSummaryWrap.hidden = true;
    }

    if (Array.isArray(meta.howTo) && meta.howTo.length) {
      drawerHowto.innerHTML = "";
      meta.howTo.forEach((step) => {
        const li = document.createElement("li");
        li.textContent = step;
        drawerHowto.appendChild(li);
      });
      drawerHowtoWrap.hidden = false;
    } else {
      drawerHowtoWrap.hidden = true;
    }

    if (meta.output) {
      drawerOutput.textContent = meta.output;
      drawerOutputWrap.hidden = false;
    } else {
      drawerOutputWrap.hidden = true;
    }

    if (meta.code) {
      drawerCodeTitle.textContent = meta.codeTitle || "Payloads & Checks";
      drawerCode.textContent = meta.code;
      drawerCodeWrap.hidden = false;
    } else {
      drawerCodeWrap.hidden = true;
    }

    if (meta.remediation) {
      drawerRemediation.textContent = meta.remediation;
      drawerRemediationWrap.hidden = false;
    } else {
      drawerRemediationWrap.hidden = true;
    }

    if (meta.table && Array.isArray(meta.table.headers) && Array.isArray(meta.table.rows)) {
      drawerTableTitle.textContent = meta.tableTitle || "Reference Table";
      drawerTable.innerHTML = "";
      const thead = document.createElement("thead");
      const thr = document.createElement("tr");
      meta.table.headers.forEach((h) => {
        const th = document.createElement("th");
        th.textContent = h;
        thr.appendChild(th);
      });
      thead.appendChild(thr);
      drawerTable.appendChild(thead);

      const tbody = document.createElement("tbody");
      meta.table.rows.forEach((row) => {
        const tr = document.createElement("tr");
        row.forEach((cell) => {
          const td = document.createElement("td");
          td.textContent = cell;
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      drawerTable.appendChild(tbody);
      drawerTableWrap.hidden = false;
    } else {
      drawerTableWrap.hidden = true;
    }

    if (Array.isArray(meta.references) && meta.references.length) {
      drawerRefs.innerHTML = "";
      meta.references.forEach((ref) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = ref.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = ref.label;
        li.appendChild(a);
        drawerRefs.appendChild(li);
      });
      drawerRefsWrap.hidden = false;
    } else {
      drawerRefsWrap.hidden = true;
    }

    drawerNote.value = state.notes[id] || "";
    syncDrawerStatusUI(id);

    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    render();
  }

  function closeDrawer() {
    if (!activeDrawerId) return;
    activeDrawerId = null;
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    render();
  }

  document.getElementById("drawer-close").addEventListener("click", closeDrawer);

  drawerCopyCode.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(drawerCode.textContent);
      toast("Payloads copied to clipboard.");
    } catch {
      toast("Could not access clipboard.");
    }
  });

  document.querySelectorAll(".sp-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!activeDrawerId) return;
      setStatus(activeDrawerId, btn.dataset.status);
      syncDrawerStatusUI(activeDrawerId);
      render();
    });
  });

  drawerNote.addEventListener("input", () => {
    if (!activeDrawerId) return;
    const val = drawerNote.value;
    if (val.trim()) {
      state.notes[activeDrawerId] = val;
    } else {
      delete state.notes[activeDrawerId];
    }
    saveState();
    render();
  });

  // Search with auto-expand to matching branches
  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value.trim();
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      allNodes.forEach((n) => {
        const hit =
          n.label.toLowerCase().includes(q) ||
          (n.subtitle && n.subtitle.toLowerCase().includes(q)) ||
          (n.meta?.summary && n.meta.summary.toLowerCase().includes(q)) ||
          (n.meta?.code && n.meta.code.toLowerCase().includes(q)) ||
          (n.meta?.remediation && n.meta.remediation.toLowerCase().includes(q)) ||
          (Array.isArray(n.meta?.howTo) && n.meta.howTo.some((h) => h.toLowerCase().includes(q))) ||
          (state.notes[n.id] && state.notes[n.id].toLowerCase().includes(q));
        if (hit) {
          let p = parentMap.get(n.id);
          while (p) {
            state.expanded[p.id] = true;
            p = parentMap.get(p.id);
          }
        }
      });
      render();
    } else {
      render();
    }
  });

  // Status filter pills (top bar plain text)
  document.querySelectorAll(".stat-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      statusFilter = statusFilter === f ? null : f;
      document.querySelectorAll(".stat-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.filter === statusFilter);
      });
      // Expand branches containing matching colored nodes so they are visible
      if (statusFilter) {
        allNodes.forEach((n) => {
          if (state.statuses[n.id] === statusFilter) {
            let p = parentMap.get(n.id);
            while (p) {
              state.expanded[p.id] = true;
              p = parentMap.get(p.id);
            }
          }
        });
      }
      render();
    });
  });

  // Header controls
  targetInput.value = state.target;
  targetInput.addEventListener("input", () => {
    state.target = targetInput.value;
    saveState();
  });

  document.getElementById("btn-home").addEventListener("click", () => centerOnRoot(true));
  document.getElementById("btn-fit").addEventListener("click", () => fitToView(true));
  document.getElementById("btn-zoom-in").addEventListener("click", () => zoomBy(1.2));
  document.getElementById("btn-zoom-out").addEventListener("click", () => zoomBy(1 / 1.2));

  document.getElementById("btn-expand-all").addEventListener("click", () => {
    allNodes.forEach((n) => {
      if (Array.isArray(n.children) && n.children.length > 0) {
        state.expanded[n.id] = true;
      }
    });
    saveState();
    render();
    fitToView(true);
  });

  document.getElementById("btn-collapse-all").addEventListener("click", () => {
    state.expanded = {};
    saveState();
    render();
    centerOnRoot(true);
  });

  document.getElementById("btn-reset").addEventListener("click", () => {
    if (!confirm("Reset all colors, expanded branches, and notes for this browser?")) return;
    state.statuses = {};
    state.expanded = {};
    state.notes = {};
    state.target = "";
    targetInput.value = "";
    statusFilter = null;
    searchQuery = "";
    searchInput.value = "";
    document.querySelectorAll(".stat-btn").forEach((b) => b.classList.remove("active"));
    closeDrawer();
    saveState();
    updateCounts();
    render();
    centerOnRoot(true);
    toast("Workflow reset.");
  });

  // Theme toggle
  const themeBtn = document.getElementById("btn-theme");
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    themeBtn.textContent = state.theme === "dark" ? "Light" : "Dark";
  }
  applyTheme();
  themeBtn.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
    saveState();
  });

  // Export & Import
  function buildMarkdownSummary() {
    const lines = [];
    const title = state.target ? `VAPT Workflow — ${state.target}` : "VAPT Workflow Summary";
    lines.push(`# ${title}`);
    lines.push(`_Exported: ${new Date().toISOString().slice(0, 10)}_`);
    lines.push("");

    const counts = { yellow: 0, green: 0, red: 0 };
    allNodes.forEach((n) => {
      const s = state.statuses[n.id];
      if (s && counts[s] !== undefined) counts[s]++;
    });
    lines.push(`- **Yellow (Testing):** ${counts.yellow}`);
    lines.push(`- **Green (Tested):** ${counts.green}`);
    lines.push(`- **Red (Vulnerability found):** ${counts.red}`);
    lines.push("");

    function walk(node, depth) {
      const s = state.statuses[node.id];
      const note = state.notes[node.id]?.trim();
      const tag = s ? `[${STATUS_LABELS[s].toUpperCase()}] ` : "[ ] ";
      if (depth === 0) {
        lines.push(`## ${tag}${node.label}`);
      } else {
        const indent = "  ".repeat(depth - 1);
        lines.push(`${indent}- ${tag}${node.label}`);
      }
      if (note) {
        const indent = depth === 0 ? "  " : "  ".repeat(depth);
        note.split("\n").forEach((nl) => lines.push(`${indent}> ${nl}`));
      }
      if (Array.isArray(node.children)) {
        node.children.forEach((c) => walk(c, depth + 1));
      }
    }
    walk(root, 0);
    return lines.join("\n");
  }

  function downloadFile(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  document.getElementById("btn-export").addEventListener("click", () => {
    exportPreview.textContent = buildMarkdownSummary();
    exportModal.hidden = false;
  });

  document.getElementById("export-close").addEventListener("click", () => {
    exportModal.hidden = true;
  });

  exportModal.addEventListener("click", (e) => {
    if (e.target === exportModal) exportModal.hidden = true;
  });

  document.getElementById("btn-download-json").addEventListener("click", () => {
    const slug = (state.target || "vapt-workflow").replace(/[^a-z0-9-_]+/gi, "-").toLowerCase();
    downloadFile(`${slug}-progress.json`, JSON.stringify(state, null, 2), "application/json");
    toast("JSON backup downloaded.");
  });

  document.getElementById("btn-download-md").addEventListener("click", () => {
    const slug = (state.target || "vapt-workflow").replace(/[^a-z0-9-_]+/gi, "-").toLowerCase();
    downloadFile(`${slug}-summary.md`, buildMarkdownSummary(), "text/markdown");
    toast("Markdown summary downloaded.");
  });

  document.getElementById("btn-copy-md").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdownSummary());
      toast("Markdown copied to clipboard.");
    } catch {
      toast("Could not access clipboard.");
    }
  });

  const importFile = document.getElementById("import-file");
  document.getElementById("btn-import").addEventListener("click", () => importFile.click());
  importFile.addEventListener("change", async () => {
    const file = importFile.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      state.target = typeof parsed.target === "string" ? parsed.target : "";
      state.theme = parsed.theme === "light" ? "light" : "dark";
      state.statuses = parsed.statuses && typeof parsed.statuses === "object" ? parsed.statuses : {};
      state.expanded = parsed.expanded && typeof parsed.expanded === "object" ? parsed.expanded : {};
      state.notes = parsed.notes && typeof parsed.notes === "object" ? parsed.notes : {};
      targetInput.value = state.target;
      applyTheme();
      saveState();
      updateCounts();
      render();
      fitToView(true);
      toast("Progress imported.");
    } catch {
      toast("Invalid JSON file.");
    } finally {
      importFile.value = "";
    }
  });

  // Welcome popup
  function openWelcome() {
    try {
      welcomeDontShow.checked = localStorage.getItem(WELCOME_KEY) === "1";
    } catch {
      welcomeDontShow.checked = false;
    }
    welcomeModal.hidden = false;
  }

  function closeWelcome() {
    try {
      if (welcomeDontShow.checked) {
        localStorage.setItem(WELCOME_KEY, "1");
      } else {
        localStorage.removeItem(WELCOME_KEY);
      }
    } catch {
      // Ignore storage errors
    }
    welcomeModal.hidden = true;
  }

  document.getElementById("welcome-close").addEventListener("click", closeWelcome);
  document.getElementById("welcome-start").addEventListener("click", closeWelcome);
  document.getElementById("btn-help").addEventListener("click", openWelcome);
  welcomeModal.addEventListener("click", (e) => {
    if (e.target === welcomeModal) closeWelcome();
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!welcomeModal.hidden) closeWelcome();
      else if (!exportModal.hidden) exportModal.hidden = true;
      else closeDrawer();
    } else if (e.key === "0" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
      fitToView(true);
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      searchInput.focus();
      searchInput.select();
    }
  });

  // Toast helper
  let toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2000);
  }

  // Keep drawer offsets synced when header/footer wrap on narrow viewports
  const topbarEl = document.querySelector(".topbar");
  const bottomBarEl = document.querySelector(".bottom-hint");
  function syncChromeHeights() {
    if (topbarEl) document.documentElement.style.setProperty("--header-h", `${topbarEl.offsetHeight}px`);
    if (bottomBarEl) document.documentElement.style.setProperty("--footer-h", `${bottomBarEl.offsetHeight}px`);
  }
  syncChromeHeights();
  window.addEventListener("resize", syncChromeHeights);
  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(syncChromeHeights);
    if (topbarEl) ro.observe(topbarEl);
    if (bottomBarEl) ro.observe(bottomBarEl);
  }

  // Initial boot
  updateCounts();
  render();
  centerOnRoot(false);

  try {
    if (localStorage.getItem(WELCOME_KEY) !== "1") {
      openWelcome();
    }
  } catch {
    openWelcome();
  }
})();
