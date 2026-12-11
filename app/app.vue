<script setup lang="ts">
const KEY = 'tdm-prototype-v1';

onMounted(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const iso = () => new Date().toISOString();
  let state = load();
  function load() { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && Array.isArray(x.tasks)) return { ...x, running: x.running || null } } catch (e) { } return { tasks: [], running: null } }
  function persist() { localStorage.setItem(KEY, JSON.stringify(state)) }
  function taskBy(id) { return state.tasks.find(t => t.id === id) }
  function latest(t) { return [...(t.records || [])].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0] || {} }
  function currentStage(t) { return latest(t).stage || '—' }
  function currentPriority(t) { return !!latest(t).high_priority }
  function secondsFmt(n) { n = Math.max(0, Math.floor(n || 0)); let h = Math.floor(n / 3600), m = Math.floor(n % 3600 / 60), s = n % 60; return h ? `${h}h ${m}m` : `${m}m ${s}s` }
  function workAfterFeedback(t) { const fb = (t.records || []).filter(r => r.feedback).sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0]; if (!fb) return null; const since = new Date(fb.created_at).getTime(); return (t.time_blocks || []).reduce((sum, b) => { const start = new Date(b.started_at).getTime(), end = new Date(b.ended_at || iso()).getTime(); return sum + Math.max(0, end - Math.max(start, since)) / 1000 }, 0) }
  function totalWork(t) { return (t.time_blocks || []).reduce((s, b) => s + (Number(b.duration_seconds) || Math.max(0, (new Date(b.ended_at) - new Date(b.started_at)) / 1000)), 0) }
  function avgPerDay(t) { const start = new Date(t.created_at || iso()).getTime(), days = Math.max((Date.now() - start) / 86400000, 1); return totalWork(t) / days }
  function notice(msg) { $('notice').textContent = msg; $('notice').classList.remove('hidden'); setTimeout(() => $('notice').classList.add('hidden'), 3500) }
  function render() {
    const opts = state.tasks.map(t => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('');
    for (const id of ['clockTask', 'recordTask', 'historyTask']) { const el = $(id), v = el.value; el.innerHTML = (id === 'historyTask' ? '<option value="">Choose a task to inspect…</option>' : '<option value="">Choose a task…</option>') + opts; if (state.tasks.some(t => t.id === v)) el.value = v }
    const stages = [...new Set(state.tasks.map(currentStage).filter(x => x && x !== '—'))].sort((a, b) => a.localeCompare(b)); const sf = $('stageFilter'), sv = sf.value; sf.innerHTML = '<option value="">All stages</option>' + stages.map(s => `<option>${esc(s)}</option>`).join(''); if (stages.includes(sv)) sf.value = sv;
    const q = $('search').value.trim().toLowerCase(), stage = sf.value, priority = $('priorityFilter').value, sort = $('sortBy').value;
    let rows = state.tasks.filter(t => (!q || t.name.toLowerCase().includes(q)) && (!stage || currentStage(t) === stage) && (priority === '' || (currentPriority(t) === (priority === 'yes'))));
    rows.sort((a, b) => { if (sort === 'name') return a.name.localeCompare(b.name); if (sort === 'priority') return Number(currentPriority(b)) - Number(currentPriority(a)) || a.name.localeCompare(b.name); if (sort === 'stage') return currentStage(a).localeCompare(currentStage(b)); if (sort === 'speed') return avgPerDay(b) - avgPerDay(a); const aa = workAfterFeedback(a), bb = workAfterFeedback(b); return (bb ?? Infinity) - (aa ?? Infinity) });
    $('taskRows').innerHTML = rows.map(t => { const since = workAfterFeedback(t), active = state.running?.task_id === t.id; return `<tr><td><div class="taskname">${esc(t.name)} ${active ? '<span class="pill">Working now</span>' : ''}</div><div class="muted" style="font-size:12px">${(t.records || []).length} records · ${(t.time_blocks || []).length} work blocks</div></td><td>${currentPriority(t) ? '<span class="priority">★ Priority</span>' : '<span class="muted">—</span>'}</td><td>${esc(currentStage(t))}</td><td class="signal">${secondsFmt(avgPerDay(t))}/day</td><td class="signal">${since === null ? '<span class="muted">No feedback yet</span>' : secondsFmt(since)}</td><td><button class="btn small" data-history="${esc(t.id)}">History</button></td></tr>` }).join('');
    $('emptyTasks').classList.toggle('hidden', rows.length > 0);
    updateClock();
    if ($('historyTask').value) renderHistory($('historyTask').value);
  }
  function closeBlock() { if (!state.running) return; const end = Date.now(), start = new Date(state.running.started_at).getTime(), t = taskBy(state.running.task_id); if (t) { const duration = Math.max(0, Math.round((end - start) / 1000)); t.time_blocks.push({ id: crypto.randomUUID(), started_at: state.running.started_at, ended_at: new Date(end).toISOString(), duration_seconds: duration }) } state.running = null; persist() }
  function updateClock() { if (!state.running) { $('clockTime').textContent = '00:00:00'; $('clockStatus').textContent = 'No active task. The timer records work blocks only while a task is selected.'; return } const t = taskBy(state.running.task_id); if (!t) { state.running = null; persist(); return } const n = Math.max(0, Math.floor((Date.now() - new Date(state.running.started_at).getTime()) / 1000)), h = String(Math.floor(n / 3600)).padStart(2, '0'), m = String(Math.floor(n % 3600 / 60)).padStart(2, '0'), s = String(n % 60).padStart(2, '0'); $('clockTime').textContent = `${h}:${m}:${s}`; $('clockStatus').textContent = `Active: ${t.name} · started ${new Date(state.running.started_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}. Switching tasks or going inactive saves this work block.`; $('clockTask').value = t.id }
  function renderHistory(id) { const t = taskBy(id); if (!t) { $('historyContent').textContent = 'Select a task to inspect its records and work sessions.'; return } const events = []; for (const r of t.records || []) events.push({ at: r.created_at, type: 'record', r }); for (const b of t.time_blocks || []) events.push({ at: b.ended_at || b.started_at, type: 'block', b }); events.sort((a, b) => new Date(b.at) - new Date(a.at)); $('historyContent').innerHTML = events.length ? `<div class="loglist">${events.map(e => e.type === 'record' ? `<article class="log"><div class="logtop"><span>${new Date(e.at).toLocaleString()}</span><span>${e.r.feedback ? '<span class="pill">Confirmed feedback</span>' : ''}${e.r.high_priority ? '<span class="pill gold">★ Priority</span>' : ''}</span></div><div style="margin-top:6px">Stage: <strong>${esc(e.r.stage || '—')}</strong></div>${e.r.message ? `<p>${esc(e.r.message)}</p>` : ''}</article>` : `<article class="log"><div class="logtop"><span>Work session · ${new Date(e.b.started_at).toLocaleString()} – ${e.b.ended_at ? new Date(e.b.ended_at).toLocaleTimeString() : 'in progress'}</span><strong>${secondsFmt(e.b.duration_seconds || ((Date.now() - new Date(e.b.started_at).getTime()) / 1000))}</strong></div></article>`).join('')}</div>` : '<div class="emptyhint">No records or work sessions yet.</div>' }
  $('taskForm').addEventListener('submit', e => { e.preventDefault(); const name = $('taskName').value.trim(); if (!name) return; const id = crypto.randomUUID(), t = { id, name, created_at: iso(), records: [], time_blocks: [] }; t.records.push({ id: crypto.randomUUID(), created_at: iso(), message: '', stage: $('taskStage').value.trim() || 'Initializing', feedback: false, high_priority: $('taskPriority').checked, time_block_id: null }); state.tasks.push(t); persist(); $('taskForm').reset(); $('taskStage').value = 'Initializing'; render(); notice('Task created.') });
  $('recordForm').addEventListener('submit', e => { e.preventDefault(); const t = taskBy($('recordTask').value); if (!t) return; const previous = latest(t); t.records.push({ id: crypto.randomUUID(), created_at: iso(), message: $('recordMessage').value.trim(), stage: $('recordStage').value.trim() || previous.stage || 'Initializing', feedback: $('recordFeedback').checked, high_priority: $('recordPriority').checked, time_block_id: null }); persist(); $('recordMessage').value = ''; $('recordStage').value = ''; $('recordFeedback').checked = false; render(); notice('Record saved.') });
  $('startBtn').addEventListener('click', () => { const t = taskBy($('clockTask').value); if (!t) { notice('Choose a task before starting.'); return } if (state.running?.task_id === t.id) return; closeBlock(); state.running = { task_id: t.id, started_at: iso() }; persist(); render() });
  $('inactiveBtn').addEventListener('click', () => { if (!state.running) return; closeBlock(); $('clockTask').value = ''; render(); notice('Work block saved. You are now inactive.') });
  ['search', 'stageFilter', 'priorityFilter', 'sortBy'].forEach(id => $(id).addEventListener('input', render)); $('clearFilters').addEventListener('click', () => { $('search').value = ''; $('stageFilter').value = ''; $('priorityFilter').value = ''; $('sortBy').value = 'feedback'; render() }); $('historyTask').addEventListener('change', e => renderHistory(e.target.value)); $('taskRows').addEventListener('click', e => { const b = e.target.closest('[data-history]'); if (b) { $('historyTask').value = b.dataset.history; renderHistory(b.dataset.history); $('historyTask').scrollIntoView({ behavior: 'smooth', block: 'center' }) } });
  $('exportBtn').addEventListener('click', () => { const data = new Blob([JSON.stringify({ ...state, exported_at: iso() }, null, 2)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = 'tdm-export.json'; a.click(); URL.revokeObjectURL(a.href) });
  $('importBtn').addEventListener('click', () => $('fileInput').click()); $('fileInput').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; try { const x = JSON.parse(await f.text()); if (!x || !Array.isArray(x.tasks) || x.tasks.some(t => !t.id || !t.name || !Array.isArray(t.records) || !Array.isArray(t.time_blocks))) throw Error('Invalid TDM JSON structure'); if (!confirm(`Replace local data with ${x.tasks.length} imported task(s)? Export your current data first if you want a backup.`)) return; state = { tasks: x.tasks, running: x.running || null }; if (state.running && !taskBy(state.running.task_id)) state.running = null; persist(); render(); notice('Import complete.') } catch (err) { alert('Could not import this file: ' + err.message) } finally { e.target.value = '' } });
  window.addEventListener('beforeunload', () => { try { persist() } catch (e) { } }); render(); setInterval(() => { updateClock(); if (state.running) render() }, 1000);
});

</script>

<template>

  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Task Decision Matrix</title>
    <style>
      :root {
        --ink: #18212f;
        --muted: #687386;
        --line: #dce2ea;
        --paper: #f5f7fa;
        --white: #fff;
        --blue: #2357a5;
        --blue2: #eaf1fc;
        --gold: #a46800;
        --goldbg: #fff4d8;
        --green: #20734a;
        --red: #a33c3c;
        --shadow: 0 8px 28px #22334a12
      }

      * {
        box-sizing: border-box
      }

      body {
        margin: 0;
        background: var(--paper);
        color: var(--ink);
        font: 15px/1.45 system-ui, -apple-system, Segoe UI, sans-serif
      }

      header {
        background: #17283f;
        color: white;
        padding: 22px max(24px, calc((100vw - 1240px)/2));
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px
      }

      h1 {
        font-size: 22px;
        margin: 0
      }

      header p {
        margin: 4px 0 0;
        color: #cad5e3;
        font-size: 13px
      }

      .wrap {
        max-width: 1240px;
        margin: 24px auto;
        padding: 0 22px
      }

      .grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px
      }

      .card {
        background: var(--white);
        border: 1px solid var(--line);
        border-radius: 12px;
        padding: 18px;
        box-shadow: var(--shadow);
        margin-bottom: 18px
      }

      .card h2 {
        font-size: 16px;
        margin: 0 0 12px
      }

      .clock {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap
      }

      .clock select {
        min-width: 240px
      }

      .clocktime {
        font-variant-numeric: tabular-nums;
        font-size: 22px;
        font-weight: 700;
        margin-left: auto
      }

      .status {
        font-size: 13px;
        color: var(--muted);
        margin-top: 8px
      }

      .btn {
        border: 1px solid var(--line);
        background: white;
        color: var(--ink);
        padding: 9px 13px;
        border-radius: 8px;
        font: inherit;
        font-size: 14px;
        cursor: pointer
      }

      .btn:hover {
        background: #f2f5f9
      }

      .btn.primary {
        background: var(--blue);
        color: white;
        border-color: var(--blue)
      }

      .btn.danger {
        color: var(--red)
      }

      .btn.small {
        padding: 5px 9px;
        font-size: 13px
      }

      .actions {
        display: flex;
        gap: 8px;
        align-items: center
      }

      label {
        font-size: 13px;
        color: #485468;
        display: block;
        margin-bottom: 5px
      }

      input,
      select,
      textarea {
        font: inherit;
        color: var(--ink);
        background: white;
        border: 1px solid #cbd3de;
        border-radius: 7px;
        padding: 9px 10px;
        width: 100%
      }

      textarea {
        min-height: 67px;
        resize: vertical
      }

      .fields {
        display: grid;
        grid-template-columns: 1.5fr 1fr 1fr;
        gap: 12px
      }

      .field.wide {
        grid-column: 1/-1
      }

      .check {
        display: flex;
        align-items: center;
        gap: 8px;
        padding-top: 24px
      }

      .check input {
        width: auto
      }

      .toolbar {
        display: flex;
        gap: 10px;
        align-items: end;
        flex-wrap: wrap;
        margin-bottom: 12px
      }

      .toolbar>div {
        min-width: 160px
      }

      .toolbar .grow {
        flex: 1;
        min-width: 220px
      }

      .tablewrap {
        overflow: auto;
        border: 1px solid var(--line);
        border-radius: 9px
      }

      table {
        border-collapse: collapse;
        width: 100%;
        min-width: 780px;
        background: white
      }

      th,
      td {
        text-align: left;
        padding: 11px 12px;
        border-bottom: 1px solid #e8ecf1;
        vertical-align: middle
      }

      th {
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: .045em;
        color: #596579;
        background: #f7f9fb
      }

      tr:last-child td {
        border-bottom: 0
      }

      .taskname {
        font-weight: 650
      }

      .priority {
        color: var(--gold);
        font-weight: 700
      }

      .muted {
        color: var(--muted)
      }

      .signal {
        font-variant-numeric: tabular-nums;
        white-space: nowrap
      }

      .empty {
        text-align: center;
        padding: 28px;
        color: var(--muted)
      }

      .foot {
        font-size: 12px;
        color: var(--muted);
        margin: 10px 2px 0
      }

      .loglist {
        display: grid;
        gap: 10px
      }

      .log {
        padding: 12px;
        border: 1px solid var(--line);
        border-radius: 8px
      }

      .logtop {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        font-size: 13px;
        color: var(--muted)
      }

      .log p {
        margin: 8px 0 0;
        white-space: pre-wrap
      }

      .pill {
        display: inline-block;
        background: var(--blue2);
        color: var(--blue);
        border-radius: 99px;
        padding: 2px 8px;
        font-size: 12px;
        margin-right: 5px
      }

      .pill.gold {
        background: var(--goldbg);
        color: var(--gold)
      }

      .notice {
        padding: 10px 12px;
        border-radius: 8px;
        background: #edf6f0;
        color: var(--green);
        font-size: 13px;
        margin: 0 0 12px
      }

      .rowend {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px
      }

      .hidden {
        display: none !important
      }

      details summary {
        cursor: pointer;
        color: var(--blue);
        font-weight: 600;
        margin-bottom: 12px
      }

      .emptyhint {
        padding: 16px;
        color: var(--muted);
        font-size: 14px
      }

      @media(max-width:760px) {
        header {
          align-items: flex-start;
          flex-direction: column
        }

        .wrap {
          margin: 14px auto;
          padding: 0 12px
        }

        .grid {
          grid-template-columns: 1fr
        }

        .fields {
          grid-template-columns: 1fr
        }

        .field.wide {
          grid-column: auto
        }

        .clocktime {
          margin-left: 0
        }

        .card {
          padding: 14px
        }
      }
    </style>
  </head>

  <body>
    <header>
      <div>
        <h1>Task Decision Matrix</h1>
        <p>Clear task history and signals. You choose what to work on.</p>
      </div>
      <div class="actions"><button class="btn" id="exportBtn">Export JSON</button><button class="btn"
          id="importBtn">Import JSON</button><input id="fileInput" type="file" accept="application/json,.json"
          class="hidden"></div>
    </header>
    <main class="wrap">
      <div id="notice" class="notice hidden"></div>
      <section class="card">
        <h2>Clocking</h2>
        <div class="clock"><select id="clockTask" aria-label="Select task to work on">
            <option value="">Choose a task…</option>
          </select><button id="startBtn" class="btn primary">Start task</button><button id="inactiveBtn"
            class="btn danger">Stop / inactive</button>
          <div class="clocktime" id="clockTime">00:00:00</div>
        </div>
        <div id="clockStatus" class="status">No active task. The timer records work blocks only while a task is
          selected.</div>
      </section>
      <div class="grid">
        <section class="card">
          <h2>Add a task</h2>
          <form id="taskForm">
            <div class="fields">
              <div class="field wide"><label for="taskName">Task name</label><input id="taskName" required
                  maxlength="180" placeholder="What needs to be done?"></div>
              <div><label for="taskStage">Current stage</label><input id="taskStage" value="Initializing"
                  maxlength="80"></div><label class="check"><input id="taskPriority" type="checkbox"> High
                priority</label>
              <div class="actions" style="align-items:end"><button class="btn primary" type="submit">Create
                  task</button></div>
            </div>
          </form>
        </section>
        <section class="card">
          <h2>Add a record</h2>
          <form id="recordForm">
            <div class="fields">
              <div><label for="recordTask">Task</label><select id="recordTask" required>
                  <option value="">Choose a task…</option>
                </select></div>
              <div><label for="recordStage">Stage after this record</label><input id="recordStage" maxlength="80"
                  placeholder="Leave blank to keep current"></div><label class="check"><input id="recordPriority"
                  type="checkbox"> High priority</label>
              <div class="field wide"><label for="recordMessage">Progress / decision note</label><textarea
                  id="recordMessage" placeholder="Short, commit-message-like note (optional)"></textarea></div><label
                class="check"><input id="recordFeedback" type="checkbox"> Confirmed direction / meaningful
                feedback</label>
              <div class="actions" style="align-items:end"><button class="btn primary" type="submit">Save
                  record</button></div>
            </div>
          </form>
          <p class="foot">Feedback means you have a confirmed direction for the next step. Prompts are optional.</p>
        </section>
      </div>
      <section class="card">
        <div class="rowend">
          <h2 style="margin:0">Task matrix</h2><button class="btn small" id="clearFilters">Reset filters</button>
        </div>
        <div class="toolbar" style="margin-top:14px">
          <div class="grow"><label for="search">Find task</label><input id="search" placeholder="Search names"></div>
          <div><label for="stageFilter">Stage</label><select id="stageFilter">
              <option value="">All stages</option>
            </select></div>
          <div><label for="priorityFilter">Priority</label><select id="priorityFilter">
              <option value="">All tasks</option>
              <option value="yes">High priority</option>
              <option value="no">Not high priority</option>
            </select></div>
          <div><label for="sortBy">Sort by</label><select id="sortBy">
              <option value="feedback">Time since feedback</option>
              <option value="priority">Priority</option>
              <option value="stage">Stage</option>
              <option value="speed">Avg. attention/day</option>
              <option value="name">Task name</option>
            </select></div>
        </div>
        <div class="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Task</th>
                <th>Priority</th>
                <th>Current stage</th>
                <th>Avg. attention/day</th>
                <th>Work since feedback</th>
                <th></th>
              </tr>
            </thead>
            <tbody id="taskRows"></tbody>
          </table>
          <div id="emptyTasks" class="empty hidden">No tasks match these filters.</div>
        </div>
        <p class="foot">“Work since feedback” sums recorded work blocks after the latest feedback event; it is not
          wall-clock age. Average attention/day = total work time ÷ elapsed days since task creation.</p>
      </section>
      <section class="card">
        <div class="rowend">
          <h2 style="margin:0">Task history</h2>
          <div style="min-width:240px"><select id="historyTask">
              <option value="">Choose a task to inspect…</option>
            </select></div>
        </div>
        <div id="historyContent" class="emptyhint">Select a task to inspect its records and work sessions.</div>
      </section>
      <p class="foot">Local prototype: data is stored in this browser on this device. Export JSON for a backup. No
        network connection is used.</p>
    </main>
  </body>
</template>