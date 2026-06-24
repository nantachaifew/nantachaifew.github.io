document.addEventListener('DOMContentLoaded', () => {
    /* ==========================================================================
       1. NAVIGATION & UI INTERACTIONS
       ========================================================================== */
    const mobileToggle = document.querySelector('.mobile-nav-toggle');
    const mobileDrawer = document.querySelector('.mobile-nav-drawer');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');

    // Toggle Mobile Menu Drawer
    mobileToggle.addEventListener('click', () => {
        mobileToggle.classList.toggle('active');
        mobileDrawer.classList.toggle('active');
        
        // Transform hamburger icon
        const spans = mobileToggle.querySelectorAll('span');
        if (mobileToggle.classList.contains('active')) {
            spans[0].style.transform = 'rotate(45deg) translate(5px, 6px)';
            spans[1].style.opacity = '0';
            spans[2].style.transform = 'rotate(-45deg) translate(5px, -6px)';
        } else {
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
        }
    });

    // Close mobile menu when clicking a link
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileToggle.classList.remove('active');
            mobileDrawer.classList.remove('active');
            const spans = mobileToggle.querySelectorAll('span');
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
        });
    });

    // Coffman Conditions Tabs
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            
            // Set active button
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Set active content
            tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === tabId) {
                    content.classList.add('active');
                }
            });
        });
    });

    /* ==========================================================================
       2. SINGLE-LANE BRIDGE ANALOGY SIMULATOR
       ========================================================================== */
    const bridge = document.querySelector('.bridge');
    const btnSimulateBridge = document.getElementById('btn-simulate-bridge');
    const btnSolveBridge = document.getElementById('btn-solve-bridge');
    const bridgeStatusText = document.getElementById('bridge-status-text');

    btnSimulateBridge.addEventListener('click', () => {
        // Trigger Deadlock State
        bridge.className = 'bridge state-deadlock';
        bridgeStatusText.textContent = 'สถานะ: เกิด Deadlock! 🚗 รถทั้งสองคันขับขึ้นสะพานและมาประชันหน้ากัน โดยไม่มีใครยอมถอยหลัง (Hold & Wait)';
        bridgeStatusText.className = 'bridge-status status-danger';
        
        btnSimulateBridge.disabled = true;
        btnSolveBridge.disabled = false;
    });

    btnSolveBridge.addEventListener('click', () => {
        // Trigger Solve State (Blue car backs off, orange crosses)
        bridge.className = 'bridge state-solve';
        bridgeStatusText.textContent = 'สถานะ: แก้ปัญหาแล้ว! 🚙 รถสีน้ำเงินยอมถอยหลบให้รถสีส้มขับข้ามสะพานไปก่อนสำเร็จ (Preemption / Release)';
        bridgeStatusText.className = 'bridge-status status-success';
        
        btnSolveBridge.disabled = true;
        
        // Reset back to initial state after animation finishes
        setTimeout(() => {
            bridge.className = 'bridge';
            bridgeStatusText.textContent = 'สถานะ: รถทั้งสองคันยังไม่ได้ขับขึ้นสะพาน';
            bridgeStatusText.className = 'bridge-status';
            btnSimulateBridge.disabled = false;
        }, 5000);
    });

    /* ==========================================================================
       3. RESOURCE ALLOCATION GRAPH (RAG) SIMULATOR
       ========================================================================== */
    const ragCanvas = document.getElementById('rag-canvas');
    const edgeSourceSelect = document.getElementById('edge-source');
    const edgeTargetSelect = document.getElementById('edge-target');
    const btnAddEdge = document.getElementById('btn-add-edge');
    const btnRemoveEdge = document.getElementById('btn-remove-edge');
    const edgesListUl = document.getElementById('edges-list-ul');
    const simStatusBadge = document.getElementById('sim-status-badge');
    const simAnalysisText = document.getElementById('sim-analysis-text');

    // Preset buttons
    const btnPresetClear = document.getElementById('btn-preset-clear');
    const btnPresetSafe = document.getElementById('btn-preset-safe');
    const btnPresetDeadlock = document.getElementById('btn-preset-deadlock');

    // Graph Configuration
    const nodes = ['P1', 'P2', 'P3', 'R1', 'R2', 'R3'];
    const nodePositions = {
        R1: { x: 250, y: 70, label: 'Resource 1', type: 'resource' },
        P2: { x: 390, y: 140, label: 'P2', type: 'process' },
        R2: { x: 390, y: 280, label: 'Resource 2', type: 'resource' },
        P3: { x: 250, y: 340, label: 'P3', type: 'process' },
        R3: { x: 110, y: 280, label: 'Resource 3', type: 'resource' },
        P1: { x: 110, y: 140, label: 'P1', type: 'process' }
    };

    let edges = []; // Array of { from, to }

    // Helper to calculate coordinates with spacing to look good
    function getEdgeCoordinates(fromId, toId) {
        const from = nodePositions[fromId];
        const to = nodePositions[toId];
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist === 0) return { x1: from.x, y1: from.y, x2: to.x, y2: to.y };
        
        const ux = dx / dist;
        const uy = dy / dist;
        
        // Node size offsets so arrows point to the node edges nicely
        const fromOffset = from.type === 'process' ? 24 : 26;
        const toOffset = to.type === 'process' ? 24 : 26;
        
        return {
            x1: from.x + ux * fromOffset,
            y1: from.y + uy * fromOffset,
            x2: from.x + ux * (dist - toOffset),
            y2: from.y + uy * (dist - toOffset)
        };
    }

    // DFS Cycle Detection in Directed Graph
    function detectCycles() {
        const adj = {};
        nodes.forEach(n => adj[n] = []);
        edges.forEach(e => {
            if (adj[e.from]) adj[e.from].push(e.to);
        });

        const visited = {};
        const recStack = {};
        const parent = {};
        let cyclePath = null;

        function dfs(u) {
            visited[u] = true;
            recStack[u] = true;

            const neighbors = adj[u] || [];
            for (const v of neighbors) {
                if (!visited[v]) {
                    parent[v] = u;
                    if (dfs(v)) return true;
                } else if (recStack[v]) {
                    // Reconstruct cycle path
                    const cycle = [v];
                    let curr = u;
                    while (curr !== v && curr) {
                        cycle.push(curr);
                        curr = parent[curr];
                    }
                    cycle.push(v);
                    cycle.reverse();
                    cyclePath = cycle;
                    return true;
                }
            }

            recStack[u] = false;
            return false;
        }

        for (const node of nodes) {
            if (!visited[node]) {
                if (dfs(node)) break;
            }
        }

        return cyclePath;
    }

    // Render RAG Graph in SVG
    function renderRAG() {
        const cycle = detectCycles();
        const cycleNodes = new Set(cycle || []);
        
        // Helper to check if an edge is part of the cycle
        function isEdgeInCycle(from, to) {
            if (!cycle) return false;
            for (let i = 0; i < cycle.length - 1; i++) {
                if (cycle[i] === from && cycle[i+1] === to) return true;
            }
            return false;
        }

        // 1. Build SVG content
        let svgContent = `
            <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0284c7" />
                </marker>
                <marker id="arrow-deadlock" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#ef4444" />
                </marker>
                <filter id="node-glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#0284c7" flood-opacity="0.15" />
                </filter>
                <filter id="node-glow-deadlock" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#ef4444" flood-opacity="0.3" />
                </filter>
            </defs>
        `;

        // 2. Draw Edges (Lines)
        edges.forEach(edge => {
            const coords = getEdgeCoordinates(edge.from, edge.to);
            const inCycle = isEdgeInCycle(edge.from, edge.to);
            const edgeClass = `rag-edge ${edge.from.startsWith('P') ? 'edge-request' : 'edge-alloc'} ${inCycle ? 'edge-deadlock' : ''}`;
            const marker = inCycle ? 'url(#arrow-deadlock)' : 'url(#arrow)';
            
            svgContent += `
                <line x1="${coords.x1}" y1="${coords.y1}" x2="${coords.x2}" y2="${coords.y2}" 
                      class="${edgeClass}" marker-end="${marker}" />
            `;
        });

        // 3. Draw Nodes (Shapes)
        Object.entries(nodePositions).forEach(([id, node]) => {
            const isDeadlocked = cycleNodes.has(id);
            const glowFilter = isDeadlocked ? 'url(#node-glow-deadlock)' : 'url(#node-glow)';
            
            if (node.type === 'process') {
                const nodeClass = `rag-node-process ${isDeadlocked ? 'deadlock-active' : ''}`;
                svgContent += `
                    <circle cx="${node.x}" cy="${node.y}" r="22" class="${nodeClass}" filter="${glowFilter}" />
                    <text x="${node.x}" y="${node.y + 5}" text-anchor="middle" class="rag-node-text" font-size="12">${id}</text>
                `;
            } else {
                const nodeClass = `rag-node-resource ${isDeadlocked ? 'deadlock-active' : ''}`;
                svgContent += `
                    <rect x="${node.x - 25}" y="${node.y - 20}" width="50" height="40" rx="6" class="${nodeClass}" filter="${glowFilter}" />
                    <text x="${node.x}" y="${node.y + 2}" text-anchor="middle" class="rag-node-text" font-size="10">${id}</text>
                    <!-- Visual dot for single unit availability -->
                    <circle cx="${node.x}" cy="${node.y + 12}" r="3" fill="${isDeadlocked ? '#ef4444' : '#0284c7'}" />
                `;
            }
        });

        ragCanvas.innerHTML = svgContent;

        // 4. Update Status UI & Analysis Messages
        if (cycle) {
            simStatusBadge.className = 'status-badge status-deadlock';
            simStatusBadge.innerHTML = `<span class="badge-icon">⚠️</span><span class="badge-text">เกิด Deadlock (วงจรอับ)</span>`;
            
            // Format nice path description
            const cycleDesc = cycle.map(node => node.startsWith('P') ? node : `${node}`).join(' ➔ ');
            simAnalysisText.innerHTML = `
                <strong>ผลการวิเคราะห์ระบบ:</strong> ⚠️ ตรวจพบวงจรรอคอยแบบเป็นวงกลม (Circular Wait): <br>
                <span class="text-danger" style="display:inline-block; margin-top:6px;">${cycleDesc}</span><br>
                ทุกโปรเซสในวงกลมนี้จะติดอยู่ในสภาวะทำงานต่อไม่ได้ เนื่องจากถือครองทรัพยากรตัวหนึ่งแต่กำลังร้องขอทรัพยากรอีกตัวที่เพื่อนถือครองอยู่
            `;
        } else {
            simStatusBadge.className = 'status-badge status-ok';
            simStatusBadge.innerHTML = `<span class="badge-icon">✓</span><span class="badge-text">ปกติ (ไม่มี Deadlock)</span>`;
            
            if (edges.length === 0) {
                simAnalysisText.innerHTML = `<strong>ผลการวิเคราะห์ระบบ:</strong> ระบบว่างเปล่า ไม่มีเส้นเชื่อมความสัมพันธ์ใน RAG ในสถานะนี้ปลอดภัยแน่นอน`;
            } else {
                simAnalysisText.innerHTML = `<strong>ผลการวิเคราะห์ระบบ:</strong> ✓ ระบบมีความสัมพันธ์กันแต่ไม่มีวงจรรอคอยแบบเป็นวงกลม ระบบสามารถจัดสรรทรัพยากรเสร็จตามลำดับได้อย่างปลอดภัย`;
            }
        }

        // 5. Update HTML Edges List
        updateEdgesListHTML();
    }

    // Refresh Edges List in Control Panel
    function updateEdgesListHTML() {
        if (edges.length === 0) {
            edgesListUl.innerHTML = `<li class="empty-list-msg">ไม่มีเส้นเชื่อมความสัมพันธ์ในขณะนี้</li>`;
            return;
        }

        edgesListUl.innerHTML = '';
        edges.forEach((edge, index) => {
            const li = document.createElement('li');
            const relationText = edge.from.startsWith('P') 
                ? `ร้องขอ: ${edge.from} ➔ ${edge.to} (Request)`
                : `ถือครอง: ${edge.from} ➔ ${edge.to} (Allocated)`;
            
            li.innerHTML = `
                <span>${relationText}</span>
                <button class="btn-delete-edge" data-index="${index}" title="ลบเส้นนี้">×</button>
            `;
            edgesListUl.appendChild(li);
        });

        // Add event listeners for direct deletion from list
        document.querySelectorAll('.btn-delete-edge').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.target.getAttribute('data-index'));
                edges.splice(index, 1);
                renderRAG();
            });
        });
    }

    // Add Edge Actions
    btnAddEdge.addEventListener('click', () => {
        const source = edgeSourceSelect.value;
        const target = edgeTargetSelect.value;

        // Validation 1: Cannot connect process-to-process or resource-to-resource
        const sourceIsProcess = source.startsWith('P');
        const targetIsProcess = target.startsWith('P');

        if (sourceIsProcess === targetIsProcess) {
            alert('❌ ข้อผิดพลาด: ไม่สามารถเชื่อมต่อระหว่าง โปรเซส➔โปรเซส หรือ ทรัพยากร➔ทรัพยากร ได้! เส้นเชื่อมต้องชี้ระหว่างโปรเซสและทรัพยากรเท่านั้น');
            return;
        }

        // Validation 2: Single-unit resource can only be held by ONE process
        // An allocation edge starts from Resource to Process (e.g. R1 -> P1)
        if (!sourceIsProcess) {
            const alreadyAllocated = edges.some(edge => edge.from === source);
            if (alreadyAllocated) {
                alert(`❌ ข้อผิดพลาด: ทรัพยากร ${source} ถูกครอบครอง (Allocated) โดยโปรเซสอื่นอยู่แล้ว! เนื่องจากมีทรัพยากรเพียงหน่วยเดียว จึงมอบให้โปรเซสซ้อนพร้อมกันไม่ได้`);
                return;
            }
        }

        // Validation 3: Avoid duplicate edges
        const duplicate = edges.some(edge => edge.from === source && edge.to === target);
        if (duplicate) {
            alert('❌ ข้อผิดพลาด: มีเส้นเชื่อมความสัมพันธ์นี้อยู่แล้วในระบบ');
            return;
        }

        // Add edge
        edges.push({ from: source, to: target });
        renderRAG();
    });

    // Remove Edge Button Action
    btnRemoveEdge.addEventListener('click', () => {
        const source = edgeSourceSelect.value;
        const target = edgeTargetSelect.value;

        const initialLength = edges.length;
        edges = edges.filter(edge => !(edge.from === source && edge.to === target));

        if (edges.length === initialLength) {
            alert('⚠️ แจ้งเตือน: ไม่พบเส้นเชื่อมที่เลือกในระบบปัจจุบัน จึงไม่สามารถลบได้');
        } else {
            renderRAG();
        }
    });

    // Presets Handlers
    btnPresetClear.addEventListener('click', () => {
        edges = [];
        setActivePresetButton(btnPresetClear);
        renderRAG();
    });

    btnPresetSafe.addEventListener('click', () => {
        // Line sequence: R1 -> P1 -> R2 -> P2 -> R3 -> P3
        edges = [
            { from: 'R1', to: 'P1' },
            { from: 'P1', to: 'R2' },
            { from: 'R2', to: 'P2' },
            { from: 'P2', to: 'R3' },
            { from: 'R3', to: 'P3' }
        ];
        setActivePresetButton(btnPresetSafe);
        renderRAG();
    });

    btnPresetDeadlock.addEventListener('click', () => {
        // Cycle: R1 -> P1 -> R2 -> P2 -> R3 -> P3 -> R1
        edges = [
            { from: 'R1', to: 'P1' },
            { from: 'P1', to: 'R2' },
            { from: 'R2', to: 'P2' },
            { from: 'P2', to: 'R3' },
            { from: 'R3', to: 'P3' },
            { from: 'P3', to: 'R1' } // Back to starting node, creating cycle
        ];
        setActivePresetButton(btnPresetDeadlock);
        renderRAG();
    });

    function setActivePresetButton(activeBtn) {
        [btnPresetClear, btnPresetSafe, btnPresetDeadlock].forEach(btn => {
            btn.classList.remove('active');
        });
        activeBtn.classList.add('active');
    }

    // Initial RAG render
    renderRAG();


    /* ==========================================================================
       4. EDUCATIONAL GAME: OS RESOURCE PLANNER (BANKER'S ALGORITHM)
       ========================================================================== */
    const gameAvailableList = document.getElementById('game-available-list');
    const gameProcessesList = document.getElementById('game-processes-list');
    const gameLogMessages = document.getElementById('game-log-messages');
    const btnRestartGame = document.getElementById('btn-restart-game');
    
    // Modal Selectors
    const modalSuccess = document.getElementById('game-modal-success');
    const modalFail = document.getElementById('game-modal-fail');
    const modalSafeSeq = document.getElementById('modal-safe-seq');
    const failReasonText = document.getElementById('fail-reason-text');
    const btnCloseSuccess = document.getElementById('btn-close-success');
    const btnCloseFail = document.getElementById('btn-close-fail');

    // Difficulty level selectors
    const difficultyButtons = document.querySelectorAll('.difficulty-selectors button');

    // Game Variables
    let gameDifficulty = 'easy'; // 'easy' or 'hard'
    let resources = []; // e.g. ['CPU'] or ['CPU', 'RAM', 'Storage']
    let totalResources = [];
    let available = [];
    let processes = [];
    let currentRequest = null; // Current active request: { pid, request: [] }

    // Init Game Configuration
    const gameConfigs = {
        easy: {
            resources: ['CPU'],
            total: [10],
            available: [2],
            processes: [
                { id: 'P1', allocated: [2], max: [6], completed: false },
                { id: 'P2', allocated: [3], max: [5], completed: false },
                { id: 'P3', allocated: [3], max: [8], completed: false }
            ]
        },
        hard: {
            resources: ['CPU', 'RAM', 'Storage'],
            total: [10, 5, 7],
            available: [3, 3, 2],
            processes: [
                { id: 'P1', allocated: [0, 1, 0], max: [7, 5, 3], completed: false },
                { id: 'P2', allocated: [2, 0, 0], max: [3, 2, 2], completed: false },
                { id: 'P3', allocated: [3, 0, 2], max: [9, 0, 2], completed: false },
                { id: 'P4', allocated: [2, 1, 1], max: [2, 2, 2], completed: false }
            ]
        }
    };

    // Initialize Game
    function initGame() {
        const config = gameConfigs[gameDifficulty];
        
        resources = [...config.resources];
        totalResources = [...config.total];
        available = [...config.available];
        
        // Deep copy processes and compute remaining need
        processes = config.processes.map(p => {
            const allocated = [...p.allocated];
            const max = [...p.max];
            const need = max.map((m, i) => m - allocated[i]);
            return {
                id: p.id,
                allocated,
                max,
                need,
                completed: false
            };
        });

        // Reset system logs
        gameLogMessages.innerHTML = `<div class="log-entry system-msg">เริ่มระบบ... ยินดีต้อนรับผู้ดูแลระบบปฏิบัติการคนใหม่! โหมดปัจจุบัน: ${gameDifficulty === 'easy' ? 'ง่าย (1 ทรัพยากร)' : 'ยาก (3 ทรัพยากร)'}</div>`;
        
        currentRequest = null;
        
        renderGameUI();
        generateNextRequest();
    }

    // Render Available resources and Processes in Game
    function renderGameUI() {
        // Render Available
        gameAvailableList.innerHTML = '';
        resources.forEach((res, index) => {
            const chip = document.createElement('div');
            chip.className = 'res-chip';
            chip.innerHTML = `
                <span class="res-chip-name">${res}</span>
                <span class="res-chip-val" id="res-val-${index}">${available[index]}</span>
            `;
            gameAvailableList.appendChild(chip);
        });

        // Render Processes List
        gameProcessesList.innerHTML = '';
        processes.forEach((proc) => {
            const row = document.createElement('div');
            row.className = `process-row-card ${proc.completed ? 'completed' : ''}`;
            
            // Build allocated bubbles HTML
            let allocHtml = '<div class="res-values-row">';
            proc.allocated.forEach((val, idx) => {
                allocHtml += `
                    <div class="res-val-bubble">
                        <span class="bubble-label">${resources[idx]}</span>
                        <span class="bubble-num">${val}</span>
                    </div>
                `;
            });
            allocHtml += '</div>';

            // Build max bubbles HTML
            let maxHtml = '<div class="res-values-row">';
            proc.max.forEach((val, idx) => {
                maxHtml += `
                    <div class="res-val-bubble">
                        <span class="bubble-label">${resources[idx]}</span>
                        <span class="bubble-num">${val}</span>
                    </div>
                `;
            });
            maxHtml += '</div>';

            // Build need bubbles HTML
            let needHtml = '<div class="res-values-row">';
            proc.need.forEach((val, idx) => {
                const isUrgent = val > available[idx];
                needHtml += `
                    <div class="res-val-bubble need-bubble ${isUrgent ? 'danger-need' : ''}">
                        <span class="bubble-label">${resources[idx]}</span>
                        <span class="bubble-num">${val}</span>
                    </div>
                `;
            });
            needHtml += '</div>';

            // Action Column (Check if there is active request for this process)
            let actionHtml = '';
            if (proc.completed) {
                actionHtml = `<span class="completion-badge">✓ สำเร็จ</span>`;
            } else if (currentRequest && currentRequest.pid === proc.id) {
                const reqString = currentRequest.request.map((r, i) => `${resources[i]}:${r}`).join(', ');
                actionHtml = `
                    <div class="game-btn-group" style="display:flex; flex-direction:column; gap:6px; width:100%;">
                        <button class="btn btn-sm btn-primary btn-game-approve" data-pid="${proc.id}">อนุมัติ</button>
                        <button class="btn btn-sm btn-outline btn-game-deny" data-pid="${proc.id}">ให้รอ</button>
                    </div>
                `;
            } else {
                actionHtml = `<span style="font-size:0.8rem; color:var(--text-light);">ไม่มีคำขอเข้ามา</span>`;
            }

            row.innerHTML = `
                <div class="p-name">${proc.id}</div>
                <div class="p-allocated">${allocHtml}</div>
                <div class="p-max">${maxHtml}</div>
                <div class="p-need">${needHtml}</div>
                <div class="p-action">${actionHtml}</div>
            `;
            
            gameProcessesList.appendChild(row);
        });

        // Add Event Listeners for Game Buttons
        const approveBtn = document.querySelector('.btn-game-approve');
        const denyBtn = document.querySelector('.btn-game-deny');

        if (approveBtn && denyBtn) {
            approveBtn.addEventListener('click', handleApproveRequest);
            denyBtn.addEventListener('click', handleDenyRequest);
        }
    }

    // Banker's Safety Algorithm Check
    function checkSystemSafety(tempProcesses, tempAvailable) {
        const work = [...tempAvailable];
        const finish = tempProcesses.map(p => p.completed);
        const sequence = [];
        
        let count = 0;
        const totalProcs = tempProcesses.length;

        while (count < totalProcs) {
            let foundRunnable = false;
            for (let i = 0; i < totalProcs; i++) {
                if (!finish[i]) {
                    // Check if Need <= Work
                    let canRun = true;
                    for (let j = 0; j < work.length; j++) {
                        if (tempProcesses[i].need[j] > work[j]) {
                            canRun = false;
                            break;
                        }
                    }

                    if (canRun) {
                        // Pretend process completes, return allocated back to work pool
                        for (let j = 0; j < work.length; j++) {
                            work[j] += tempProcesses[i].allocated[j];
                        }
                        finish[i] = true;
                        sequence.push(tempProcesses[i].id);
                        foundRunnable = true;
                        count++;
                    }
                }
            }

            if (!foundRunnable) {
                break; // Stuck! Unsafe state.
            }
        }

        const isSafe = finish.every(f => f);
        return { safe: isSafe, sequence };
    }

    // Generate next pending request in game
    function generateNextRequest() {
        // Check if all processes are completed
        const allCompleted = processes.every(p => p.completed);
        if (allCompleted) {
            // Find final sequence of work
            const safety = checkSystemSafety(processes, available);
            modalSafeSeq.textContent = `ลำดับการทำงานที่ปลอดภัย (Safe Sequence): ` + safety.sequence.join(' ➔ ');
            setTimeout(() => {
                modalSuccess.classList.add('active');
            }, 600);
            return;
        }

        // Gather incomplete processes
        const incomplete = processes.filter(p => !p.completed);
        if (incomplete.length === 0) return;

        // Choose a random incomplete process
        const randomProc = incomplete[Math.floor(Math.random() * incomplete.length)];
        const request = [];

        // With 0.6 probability, try to generate a valid request (<= Need and <= Available)
        // With 0.4 probability, generate an unsafe request to challenge the player
        const isUnsafeChallenge = Math.random() < 0.45;
        
        let validRequestFound = false;
        let attempts = 0;

        while (!validRequestFound && attempts < 20) {
            attempts++;
            request.length = 0; // Clear
            
            // Build a random request array
            let hasZeroFlag = true;
            resources.forEach((_, idx) => {
                const maxPossibleReq = Math.min(randomProc.need[idx], available[idx]);
                if (maxPossibleReq > 0) {
                    // Random value between 0 and maxPossibleReq
                    const val = Math.floor(Math.random() * (maxPossibleReq + 1));
                    request.push(val);
                    if (val > 0) hasZeroFlag = false;
                } else {
                    request.push(0);
                }
            });

            // Ensure request has at least one positive value
            if (hasZeroFlag) {
                // Force request at least one unit of resource that process still needs
                const needIndices = [];
                randomProc.need.forEach((n, idx) => {
                    if (n > 0 && available[idx] > 0) needIndices.push(idx);
                });
                
                if (needIndices.length > 0) {
                    const randomNeedIdx = needIndices[Math.floor(Math.random() * needIndices.length)];
                    request[randomNeedIdx] = Math.min(randomProc.need[randomNeedIdx], available[randomNeedIdx]);
                } else {
                    // Process has no needs that are available. Generate request exceeding available
                    const unmetIndices = [];
                    randomProc.need.forEach((n, idx) => {
                        if (n > 0) unmetIndices.push(idx);
                    });
                    if (unmetIndices.length > 0) {
                        const randomUnmetIdx = unmetIndices[Math.floor(Math.random() * unmetIndices.length)];
                        request[randomUnmetIdx] = Math.min(randomProc.need[randomUnmetIdx], available[randomUnmetIdx] + 1);
                    } else {
                        // Fallback, just request 1 CPU
                        request[0] = 1;
                    }
                }
            }

            // Safety Evaluation of the temp request
            const tempAvailable = available.map((val, idx) => val - request[idx]);
            const tempProcesses = processes.map(p => {
                if (p.id === randomProc.id) {
                    const tempAlloc = p.allocated.map((val, idx) => val + request[idx]);
                    const tempNeed = p.max.map((max, idx) => max - tempAlloc[idx]);
                    return {
                        id: p.id,
                        allocated: tempAlloc,
                        need: tempNeed,
                        completed: p.completed
                    };
                }
                return { ...p };
            });

            const safetyResult = checkSystemSafety(tempProcesses, tempAvailable);

            if (isUnsafeChallenge) {
                // We want this request to be UNSAFE but structurally possible (Request <= Available)
                const isPossible = request.every((r, idx) => r <= available[idx]);
                if (isPossible && !safetyResult.safe) {
                    validRequestFound = true; // Unsafe request generated!
                }
            } else {
                // We want a SAFE request (Request <= Available and Safety = True)
                const isPossible = request.every((r, idx) => r <= available[idx]);
                if (isPossible && safetyResult.safe) {
                    validRequestFound = true; // Safe request generated!
                }
            }
        }

        // Setup the request state
        currentRequest = {
            pid: randomProc.id,
            request: request
        };

        const reqString = request.map((r, i) => `${resources[i]}:${r}`).join(', ');
        addGameLog(`🔔 คำขอใหม่: โปรเซส ${randomProc.id} ร้องขอทรัพยากร [ ${reqString} ]`, 'alloc-msg');

        renderGameUI();
    }

    // Handle Approve Click
    function handleApproveRequest() {
        if (!currentRequest) return;
        
        const pid = currentRequest.pid;
        const request = currentRequest.request;
        const proc = processes.find(p => p.id === pid);

        // Double check availability (should always be true based on generator, but good practice)
        const canFulfill = request.every((r, idx) => r <= available[idx]);
        if (!canFulfill) {
            alert('❌ ทรัพยากรในระบบ Available มีไม่เพียงพอกับคำขอนี้!');
            return;
        }

        // Perform temporary allocation
        available = available.map((val, idx) => val - request[idx]);
        proc.allocated = proc.allocated.map((val, idx) => val + request[idx]);
        proc.need = proc.max.map((max, idx) => max - proc.allocated[idx]);

        // Evaluate safety dynamically
        const safetyResult = checkSystemSafety(processes, available);

        const reqString = request.map((r, i) => `${resources[i]}:${r}`).join(', ');
        
        if (safetyResult.safe) {
            // SAFE: Commit allocation
            addGameLog(`✓ อนุมัติสำเร็จ: จัดสรร [ ${reqString} ] ให้โปรเซส ${pid}. ระบบอยู่ในสถานะปลอดภัย (Safe State)`, 'done-msg');
            
            // Check if process finished (need is all 0)
            const isFinished = proc.need.every(val => val === 0);
            if (isFinished) {
                proc.completed = true;
                // Return all allocated resources to available pool
                available = available.map((val, idx) => val + proc.allocated[idx]);
                proc.allocated = proc.allocated.map(() => 0); // Reset allocated to 0 since it is finished
                addGameLog(`🎉 โปรเซส ${pid} ประมวลผลเสร็จสิ้น คืนทรัพยากรสูงสุดกลับสู่ส่วนกลาง!`, 'system-msg');
            }

            currentRequest = null;
            renderGameUI();
            
            // Wait slightly before generating next request for better UX feel
            setTimeout(generateNextRequest, 1000);
        } else {
            // UNSAFE: Deadlock occurred! Fail the game
            addGameLog(`⚠️ ล้มเหลว! การจัดสรร [ ${reqString} ] ให้โปรเซส ${pid} ทำให้ระบบเข้าสู่สภาวะไม่ปลอดภัย (Unsafe State)!`, 'err-msg');
            renderGameUI();
            
            // Trigger failure modal
            const safetyAfterFailing = checkSystemSafety(processes, available);
            failReasonText.innerHTML = `
                คุณอนุมัติทรัพยากรให้กับโปรเซส <strong>${pid}</strong> ส่งผลให้ทรัพยากรคงเหลือ (Available) ในระบบ ลดลงต่ำเกินไป <br>
                ระบบในสภาวะนี้ไม่หลงเหลือลำดับการทำงานที่ปลอดภัย (Unsafe State) อีกต่อไป ส่งผลให้โปรเซสอื่นๆ ที่รอคิวเกิด **Deadlock (วงจรอับ)**
            `;
            setTimeout(() => {
                modalFail.classList.add('active');
            }, 600);
        }
    }

    // Handle Deny / Wait Click
    function handleDenyRequest() {
        if (!currentRequest) return;
        
        const pid = currentRequest.pid;
        const request = currentRequest.request;
        const proc = processes.find(p => p.id === pid);

        // Evaluate if it would have been safe
        // Temporarily allocate to test safety
        const testAvailable = available.map((val, idx) => val - request[idx]);
        const testProcesses = processes.map(p => {
            if (p.id === pid) {
                const tempAlloc = p.allocated.map((val, idx) => val + request[idx]);
                const tempNeed = p.max.map((max, idx) => max - tempAlloc[idx]);
                return {
                    id: p.id,
                    allocated: tempAlloc,
                    need: tempNeed,
                    completed: p.completed
                };
            }
            return { ...p };
        });

        const safetyResult = checkSystemSafety(testProcesses, testAvailable);
        const reqString = request.map((r, i) => `${resources[i]}:${r}`).join(', ');

        if (!safetyResult.safe) {
            // CORRECT DECISION: It was unsafe!
            addGameLog(`🛡️ ตัดสินใจถูกต้อง! ปฏิเสธคำขอ [ ${reqString} ] ของ ${pid} เนื่องจากตรวจพบความเสี่ยงที่จะทำให้เกิด Unsafe State`, 'done-msg');
        } else {
            // CORRECT BUT SUBOPTIMAL: It was safe, but player denied it. Keep game going
            addGameLog(`ℹ️ แจ้งเตือน: ปฏิเสธคำขอ [ ${reqString} ] ของ ${pid}. (วิเคราะห์: คำขอนี้ปลอดภัย อนุมัติได้ แต่ระบบยังดำเนินต่ออย่างปลอดภัย)`, 'system-msg');
        }

        currentRequest = null;
        renderGameUI();
        
        // Wait and load next request
        setTimeout(generateNextRequest, 1000);
    }

    // Helper to log messages in virtual console
    function addGameLog(msg, typeClass = '') {
        const entry = document.createElement('div');
        entry.className = `log-entry ${typeClass}`;
        entry.textContent = msg;
        gameLogMessages.appendChild(entry);
        
        // Auto scroll to bottom
        gameLogMessages.scrollTop = gameLogMessages.scrollHeight;
    }

    // Restart game listener
    btnRestartGame.addEventListener('click', initGame);

    // Modal buttons listeners
    btnCloseSuccess.addEventListener('click', () => {
        modalSuccess.classList.remove('active');
        initGame();
    });

    btnCloseFail.addEventListener('click', () => {
        modalFail.classList.remove('active');
        initGame();
    });

    // Difficulty switch listeners
    difficultyButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            difficultyButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            gameDifficulty = btn.getAttribute('data-level');
            initGame();
        });
    });

    // Initial game launch
    initGame();
});
