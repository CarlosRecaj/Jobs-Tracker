(() => {
  const CFG = window.APP_CONFIG || {};
  const PREFIX = CFG.storagePrefix || 'jobtracker_v1';
  const STORAGE_OVERRIDES = `${PREFIX}_overrides`;
  const STORAGE_CUSTOM = `${PREFIX}_custom`;
  const STORAGE_DELETED = `${PREFIX}_deleted`;
  const STORAGE_THEME = `${PREFIX}_theme`;
  const BACKUP_FORMAT = CFG.backupFormat || 'jobtracker-backup';
  const DEFAULT_START_WINDOW = CFG.defaultStartWindow || 'TBD';

  const TRACK_DEFS = Array.isArray(CFG.tracks) && CFG.tracks.length > 0
    ? CFG.tracks
    : [
        { name: 'General', bg: 'var(--track-default-bg)', fg: 'var(--track-default-fg)', bar: 'var(--track-default-bar)' }
      ];
  const TRACKS = TRACK_DEFS.map((t) => t.name);
  const TRACK_COLORS = Object.fromEntries(
    TRACK_DEFS.map((t) => [t.name, { bg: t.bg, fg: t.fg, bar: t.bar }])
  );

  const REGION_DEFS = Array.isArray(CFG.regions) && CFG.regions.length > 0
    ? CFG.regions
    : [
        { name: 'Local', color: 'var(--color-accent)', cssClass: 'region-cat', match: /local|barcelona|madrid/i },
        { name: 'International', color: 'var(--color-cool)', cssClass: 'region-eu', match: /./ }
      ];

  const MAP_HUBS = Array.isArray(CFG.mapHubs) ? CFG.mapHubs : [];
  const SHOW_MAP = CFG.showMap !== false && MAP_HUBS.length > 0;

  const STATUS_DEFS = Array.isArray(CFG.statuses) && CFG.statuses.length > 0
    ? CFG.statuses
    : [
        { value: 'New', label: 'To Review (New)' },
        { value: 'Saved', label: 'Saved' },
        { value: 'Applied', label: 'Applied' },
        { value: 'OA / Assessment', label: 'OA / Assessment' },
        { value: 'Interview', label: 'Interview' },
        { value: 'Final Round', label: 'Final Round' },
        { value: 'Offer', label: 'Offer' },
        { value: 'Rejected', label: 'Rejected' },
        { value: 'Discarded', label: 'Discarded' }
      ];
  const STATUS_OPTIONS = STATUS_DEFS.map((s) => s.value);

  const KANBAN_COLUMNS = Array.isArray(CFG.kanbanColumns) && CFG.kanbanColumns.length > 0
    ? CFG.kanbanColumns
    : [
        { key: 'New', title: 'To Review', statuses: ['New'] },
        { key: 'Saved', title: 'Saved', statuses: ['Saved'] },
        { key: 'Applied', title: 'Applied', statuses: ['Applied'] },
        { key: 'Interview', title: 'OA / Interviews', statuses: ['OA / Assessment', 'Interview', 'Final Round'] },
        { key: 'Offer', title: 'Offers', statuses: ['Offer'] },
        { key: 'Discarded', title: 'Discarded', statuses: ['Rejected', 'Discarded'] }
      ];

  let lastDeletedJob = null;

  // State
  let state = {
    search: '',
    track: 'ALL',
    region: 'ALL',
    hub: 'ALL',
    status: 'ALL',
    sort: 'priority',
    view: 'kanban'
  };

  // DOM references
  const el = {
    appTitle: document.getElementById('appTitle'),
    appSubtitle: document.getElementById('appSubtitle'),
    kpiOfferGoal: document.getElementById('kpiOfferGoal'),
    mapWrap: document.getElementById('mapWrap'),
    kpiTotal: document.getElementById('kpiTotal'),
    kpiShown: document.getElementById('kpiShown'),
    kpiNew: document.getElementById('kpiNew'),
    kpiSaved: document.getElementById('kpiSaved'),
    kpiApplied: document.getElementById('kpiApplied'),
    kpiInterview: document.getElementById('kpiInterview'),
    kpiOffer: document.getElementById('kpiOffer'),
    trackBars: document.getElementById('trackBars'),
    regionBars: document.getElementById('regionBars'),
    trackPills: document.getElementById('trackPills'),
    searchInput: document.getElementById('searchInput'),
    regionFilter: document.getElementById('regionFilter'),
    statusFilter: document.getElementById('statusFilter'),
    sortSelect: document.getElementById('sortSelect'),
    viewTableBtn: document.getElementById('viewTableBtn'),
    viewKanbanBtn: document.getElementById('viewKanbanBtn'),
    tableView: document.getElementById('tableView'),
    kanbanView: document.getElementById('kanbanView'),
    jobsTableBody: document.getElementById('jobsTableBody'),
    emptyState: document.getElementById('emptyState'),
    btnClearFilters: document.getElementById('btnClearFilters'),
    btnToolbarClear: document.getElementById('btnToolbarClear'),
    btnAddOffer: document.getElementById('btnAddOffer'),
    btnImportJson: document.getElementById('btnImportJson'),
    btnExportCsv: document.getElementById('btnExportCsv'),
    btnExportJson: document.getElementById('btnExportJson'),
    importModalBackdrop: document.getElementById('importModalBackdrop'),
    btnCloseImportModal: document.getElementById('btnCloseImportModal'),
    btnCancelImport: document.getElementById('btnCancelImport'),
    btnConfirmImport: document.getElementById('btnConfirmImport'),
    btnCopySchema: document.getElementById('btnCopySchema'),
    importFileInput: document.getElementById('importFileInput'),
    importJsonInput: document.getElementById('importJsonInput'),
    importOverwriteDupes: document.getElementById('importOverwriteDupes'),
    importSchemaPreview: document.getElementById('importSchemaPreview'),
    importFeedback: document.getElementById('importFeedback'),
    btnTheme: document.getElementById('btnTheme'),
    hubMapPins: document.getElementById('hubMapPins'),
    hubSummaryLabel: document.getElementById('hubSummaryLabel'),
    offerSealBadge: document.getElementById('offerSealBadge'),
    btnResetLocal: document.getElementById('btnResetLocal'),
    btnBackupState: document.getElementById('btnBackupState'),
    btnRestoreState: document.getElementById('btnRestoreState'),
    restoreBackupInput: document.getElementById('restoreBackupInput'),
    modalBackdrop: document.getElementById('modalBackdrop'),
    modalTitle: document.getElementById('modalTitle'),
    btnCloseModal: document.getElementById('btnCloseModal'),
    offerForm: document.getElementById('offerForm'),
    btnDeleteOffer: document.getElementById('btnDeleteOffer'),
    btnOpenLinkModal: document.getElementById('btnOpenLinkModal'),
    fId: document.getElementById('fId'),
    fCompany: document.getElementById('fCompany'),
    fCompanySector: document.getElementById('fCompanySector'),
    fRole: document.getElementById('fRole'),
    fTrack: document.getElementById('fTrack'),
    fRegion: document.getElementById('fRegion'),
    fLocation: document.getElementById('fLocation'),
    fStartWindow: document.getElementById('fStartWindow'),
    fStatus: document.getElementById('fStatus'),
    fPriority: document.getElementById('fPriority'),
    fDateApplied: document.getElementById('fDateApplied'),
    fDeadline: document.getElementById('fDeadline'),
    fUrl: document.getElementById('fUrl'),
    fNextStep: document.getElementById('fNextStep'),
    fAtsKeywords: document.getElementById('fAtsKeywords'),
    fTags: document.getElementById('fTags'),
    fNotes: document.getElementById('fNotes')
  };

  // Apply config to static chrome and form selects
  function applyConfig() {
    if (CFG.title) {
      document.title = `${CFG.title} — Job Search & Application Tracker`;
      if (el.appTitle) el.appTitle.textContent = CFG.title;
    }
    if (CFG.subtitle && el.appSubtitle) {
      el.appSubtitle.textContent = CFG.subtitle;
    }
    if (CFG.offerGoalLabel && el.kpiOfferGoal) {
      el.kpiOfferGoal.textContent = CFG.offerGoalLabel;
    }
    if (el.fStartWindow) {
      el.fStartWindow.placeholder = DEFAULT_START_WINDOW;
      el.fStartWindow.value = DEFAULT_START_WINDOW;
    }
    if (el.fTrack) {
      el.fTrack.innerHTML = TRACKS.map(
        (t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`
      ).join('');
    }
    if (el.fRegion) {
      el.fRegion.innerHTML = REGION_DEFS.map(
        (r) => `<option value="${escapeHtml(r.name)}">${escapeHtml(r.name)}</option>`
      ).join('');
    }
    if (el.fStatus) {
      el.fStatus.innerHTML = STATUS_DEFS.map(
        (s) => `<option value="${escapeHtml(s.value)}">${escapeHtml(s.label)}</option>`
      ).join('');
    }
    if (el.mapWrap && !SHOW_MAP) {
      el.mapWrap.classList.add('hidden');
      if (el.hubSummaryLabel) el.hubSummaryLabel.textContent = 'Click a region to filter';
    }
  }

  // Persistence helpers
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getAllJobs() {
    const base = Array.isArray(window.JOBS_DATA) ? window.JOBS_DATA : [];
    const overrides = loadJSON(STORAGE_OVERRIDES, {});
    const custom = loadJSON(STORAGE_CUSTOM, []);
    const deleted = new Set(loadJSON(STORAGE_DELETED, []));

    const mergedBase = base
      .filter((j) => !deleted.has(j.id))
      .map((j) => (overrides[j.id] ? { ...j, ...overrides[j.id] } : { ...j }));

    const mergedCustom = custom
      .filter((j) => !deleted.has(j.id))
      .map((j) => (overrides[j.id] ? { ...j, ...overrides[j.id] } : { ...j }));

    return [...mergedCustom, ...mergedBase];
  }

  function upsertJob(job) {
    const baseIds = new Set((window.JOBS_DATA || []).map((j) => j.id));
    if (baseIds.has(job.id)) {
      const overrides = loadJSON(STORAGE_OVERRIDES, {});
      overrides[job.id] = job;
      saveJSON(STORAGE_OVERRIDES, overrides);
    } else {
      const custom = loadJSON(STORAGE_CUSTOM, []);
      const idx = custom.findIndex((j) => j.id === job.id);
      if (idx >= 0) {
        custom[idx] = job;
      } else {
        custom.unshift(job);
      }
      saveJSON(STORAGE_CUSTOM, custom);
    }
  }

  function updateJobStatus(id, newStatus) {
    const jobs = getAllJobs();
    const target = jobs.find((j) => j.id === id);
    if (!target) return;
    target.status = newStatus;
    if (newStatus === 'Applied' && !target.dateApplied) {
      target.dateApplied = new Date().toISOString().slice(0, 10);
    }
    upsertJob(target);
    render();
  }

  function deleteJob(id) {
    const job = getAllJobs().find((j) => j.id === id) || null;
    const deleted = new Set(loadJSON(STORAGE_DELETED, []));
    deleted.add(id);
    saveJSON(STORAGE_DELETED, [...deleted]);
    if (job) lastDeletedJob = job;
  }

  function restoreLastDeletedJob() {
    if (!lastDeletedJob) return;
    const deleted = new Set(loadJSON(STORAGE_DELETED, []));
    deleted.delete(lastDeletedJob.id);
    saveJSON(STORAGE_DELETED, [...deleted]);
    lastDeletedJob = null;
    render();
  }

  // Filtering & sorting
  function getFilteredJobs(allJobs) {
    const q = state.search.trim().toLowerCase();
    const filtered = allJobs.filter((job) => {
      if (state.track !== 'ALL' && job.track !== state.track) return false;
      if (state.region !== 'ALL' && job.region !== state.region) return false;
      if (state.hub !== 'ALL') {
        const hubDef = MAP_HUBS.find((h) => h.key === state.hub);
        if (hubDef && !hubDef.match.test(`${job.location || ''} ${job.region || ''}`)) return false;
      }
      if (state.status === 'INTERVIEW_GROUP') {
        if (!['OA / Assessment', 'Interview', 'Final Round'].includes(job.status)) return false;
      } else if (state.status !== 'ALL' && job.status !== state.status) {
        return false;
      }
      if (q) {
        const hay = [
          job.company,
          job.companySector,
          job.role,
          job.track,
          job.location,
          job.region,
          job.notes,
          job.nextStep,
          ...(job.atsKeywords || []),
          ...(job.tags || [])
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (state.sort === 'priority') {
        return (b.priority || 0) - (a.priority || 0) || a.company.localeCompare(b.company);
      }
      if (state.sort === 'dateAdded') {
        return (b.dateAdded || '').localeCompare(a.dateAdded || '');
      }
      if (state.sort === 'company') {
        return a.company.localeCompare(b.company);
      }
      if (state.sort === 'status') {
        return STATUS_OPTIONS.indexOf(a.status) - STATUS_OPTIONS.indexOf(b.status);
      }
      return 0;
    });

    return filtered;
  }

  // Formatting helpers
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderStars(n) {
    const val = Math.max(1, Math.min(5, Number(n) || 3));
    return '★'.repeat(val) + '☆'.repeat(5 - val);
  }

  function trackStyle(track) {
    return TRACK_COLORS[track] || { bg: 'var(--track-default-bg)', fg: 'var(--track-default-fg)', bar: 'var(--track-default-bar)' };
  }

  function regionClass(regionName) {
    const def = REGION_DEFS.find((r) => r.name === regionName);
    return def?.cssClass || 'region-eu';
  }

  // Rendering
  function renderKPIs(allJobs, filteredJobs) {
    el.kpiTotal.textContent = allJobs.length;
    el.kpiShown.textContent = `${filteredJobs.length} shown`;
    el.kpiNew.textContent = allJobs.filter((j) => j.status === 'New').length;
    el.kpiSaved.textContent = allJobs.filter((j) => j.status === 'Saved').length;
    el.kpiApplied.textContent = allJobs.filter((j) => j.status === 'Applied').length;
    el.kpiInterview.textContent = allJobs.filter((j) =>
      ['OA / Assessment', 'Interview', 'Final Round'].includes(j.status)
    ).length;
    el.kpiOffer.textContent = allJobs.filter((j) => j.status === 'Offer').length;

    document.querySelectorAll('.kpi-card[data-kpi-status]').forEach((card) => {
      const kpiStatus = card.dataset.kpiStatus;
      const active = kpiStatus === state.status && (kpiStatus !== 'ALL' || state.status === 'ALL');
      const isHighlighted = kpiStatus !== 'ALL' && state.status === kpiStatus;
      card.classList.toggle('is-active', isHighlighted);
      card.setAttribute('aria-pressed', String(active && isHighlighted));
    });
  }

  function renderAnalytics(allJobs) {
    const total = Math.max(allJobs.length, 1);

    // Track distribution
    const trackNames = new Set([...TRACKS, ...allJobs.map((j) => j.track).filter(Boolean)]);
    const trackCounts = [...trackNames]
      .map((t) => ({
        label: t,
        count: allJobs.filter((j) => j.track === t).length,
        color: trackStyle(t).bar
      }))
      .filter((item) => item.count > 0);

    el.trackBars.innerHTML = trackCounts.length
      ? trackCounts
          .map((item) => {
            const activeCls = state.track === item.label ? ' is-active' : '';
            return `
      <button type="button" class="bar-row bar-row-btn${activeCls}" data-filter-track="${escapeHtml(item.label)}" aria-pressed="${state.track === item.label}">
        <span class="bar-label">${escapeHtml(item.label)}</span>
        <span class="bar-track">
          <span class="bar-fill" style="display:block;width:${Math.round((item.count / total) * 100)}%; background:${item.color}"></span>
        </span>
        <span class="bar-count">${item.count}</span>
      </button>`;
          })
          .join('')
      : '<p class="muted-text">No jobs loaded yet.</p>';

    // Region distribution
    const regions = REGION_DEFS.map((r) => ({
      label: r.name,
      count: allJobs.filter((j) => j.region === r.name).length,
      color: r.color || 'var(--color-accent)'
    }));

    el.regionBars.innerHTML = regions
      .map((item) => {
        const activeCls = state.region === item.label ? ' is-active' : '';
        return `
      <button type="button" class="bar-row bar-row-btn${activeCls}" data-filter-region="${escapeHtml(item.label)}" aria-pressed="${state.region === item.label}">
        <span class="bar-label">${escapeHtml(item.label)}</span>
        <span class="bar-track">
          <span class="bar-fill" style="display:block;width:${Math.round((item.count / total) * 100)}%; background:${item.color}"></span>
        </span>
        <span class="bar-count">${item.count}</span>
      </button>`;
      })
      .join('');

    if (SHOW_MAP && el.hubMapPins) {
      el.hubMapPins.innerHTML = MAP_HUBS.map((hub) => {
        const count = allJobs.filter((j) => hub.match.test(`${j.location || ''} ${j.region || ''}`)).length;
        if (count === 0) return '';
        const isActive = state.hub === hub.key;
        const catCls = hub.isCat ? ' map-pin--cat' : '';
        const actCls = isActive ? ' is-active' : '';
        return `<button type="button" class="map-pin${catCls}${actCls}" style="left:${hub.x}%;top:${hub.y}%" data-hub-key="${hub.key}" aria-pressed="${isActive}" title="Filter by ${escapeHtml(hub.label)} (${count} jobs)"><span>${escapeHtml(hub.label)}</span><span class="map-pin-count">${count}</span></button>`;
      }).join('');
    }

    if (el.hubSummaryLabel && SHOW_MAP) {
      const activeHub = MAP_HUBS.find((h) => h.key === state.hub);
      el.hubSummaryLabel.textContent = activeHub
        ? `Active filter: ${activeHub.label}`
        : 'Click a hub on the map to filter';
    }
  }

  function renderTrackPills(allJobs) {
    if (!el.trackPills) return;
    const counts = { ALL: allJobs.length };
    TRACKS.forEach((t) => {
      counts[t] = allJobs.filter((j) => j.track === t).length;
    });

    const items = ['ALL', ...TRACKS];
    el.trackPills.innerHTML = items
      .map((t) => {
        const label = t === 'ALL' ? `All (${counts.ALL})` : `${t} (${counts[t] || 0})`;
        const active = state.track === t ? 'active' : '';
        return `<button class="pill ${active}" data-track="${escapeHtml(t)}">${escapeHtml(label)}</button>`;
      })
      .join('');
  }

  function renderTable(jobs) {
    if (jobs.length === 0) {
      el.jobsTableBody.innerHTML = '';
      el.emptyState.classList.remove('hidden');
      return;
    }

    el.emptyState.classList.add('hidden');
    el.jobsTableBody.innerHTML = jobs
      .map((job) => {
        const ts = trackStyle(job.track);
        const rCls = regionClass(job.region);
        const atsHtml = (job.atsKeywords || [])
          .slice(0, 5)
          .map((k) => `<span class="ats-tag" title="ATS keyword">${escapeHtml(k)}</span>`)
          .join('');
        const tagsHtml = (job.tags || [])
          .slice(0, 3)
          .map((t) => `<span class="mini-tag">${escapeHtml(t)}</span>`)
          .join('');
        const statusOpts = STATUS_OPTIONS.map(
          (s) => `<option value="${escapeHtml(s)}" ${job.status === s ? 'selected' : ''}>${escapeHtml(s)}</option>`
        ).join('');

        return `
        <tr class="job-row" style="--card-track-bg:${ts.bg};--card-track-bar:${ts.bar}">
          <td>
            <div class="company-cell">
              <div class="company-top">
                <span class="company-name">${escapeHtml(job.company)}</span>
                <span class="region-tag ${rCls}">${escapeHtml(job.region)}</span>
              </div>
              ${job.companySector ? `<span class="company-sector">${escapeHtml(job.companySector)}</span>` : ''}
              <span class="role-title">${escapeHtml(job.role)}</span>
              ${atsHtml ? `<div class="tags-inline">${atsHtml}</div>` : ''}
              <div class="tags-inline">${tagsHtml}</div>
            </div>
          </td>
          <td>
            <span class="track-badge" style="background:${ts.bg};color:${ts.fg}">${escapeHtml(job.track)}</span>
          </td>
          <td>${escapeHtml(job.location)}</td>
          <td>${escapeHtml(job.startWindow || DEFAULT_START_WINDOW)}</td>
          <td><span class="stars" title="Priority ${job.priority}/5">${renderStars(job.priority)}</span></td>
          <td>
            <select class="status-select" data-status-id="${escapeHtml(job.id)}" aria-label="Change status">
              ${statusOpts}
            </select>
          </td>
          <td><span class="deadline-text">${escapeHtml(job.deadline || '—')}</span></td>
          <td class="col-actions">
            <div class="actions-wrap">
              <button class="btn btn-secondary btn-sm" data-edit-id="${escapeHtml(job.id)}">Details</button>
              ${
                job.url
                  ? `<a class="btn btn-primary btn-sm" href="${escapeHtml(job.url)}" target="_blank" rel="noopener">Open</a>`
                  : ''
              }
            </div>
          </td>
        </tr>`;
      })
      .join('');
  }

  function renderKanban(jobs) {
    const discardedCount = jobs.filter((j) => ['Rejected', 'Discarded'].includes(j.status)).length;
    const undoHtml = lastDeletedJob
      ? `<div class="kanban-undo-bar" role="status">
           <span>Job deleted: <strong>${escapeHtml(lastDeletedJob.company)}</strong></span>
           <button type="button" class="btn btn-secondary btn-sm" id="btnUndoDelete">Undo</button>
         </div>`
      : '';

    const trashHtml = `
      <div class="kanban-actions-bar">
        <div class="kanban-trash-zone" id="kanbanTrashZone" aria-label="Drop zone to delete jobs">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 6h18"></path>
            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
          </svg>
          <span>Drag a job here to delete it permanently, or double-click any card to open its details.</span>
          ${
            discardedCount > 0
              ? `<button type="button" class="btn btn-danger btn-sm" id="btnPurgeDiscarded">Delete discarded (${discardedCount})</button>`
              : ''
          }
        </div>
        ${undoHtml}
      </div>`;

    const columnsHtml = KANBAN_COLUMNS.map((col) => {
      const colJobs = jobs.filter((j) => col.statuses.includes(j.status));
      const cardsHtml = colJobs
        .map((job) => {
          const ts = trackStyle(job.track);
          const atsCardHtml = (job.atsKeywords || [])
            .slice(0, 4)
            .map((k) => `<span class="ats-tag">${escapeHtml(k)}</span>`)
            .join('');
          return `
          <div class="kanban-card" style="--card-track-bg:${ts.bg};--card-track-bar:${ts.bar}" draggable="true" data-job-id="${escapeHtml(job.id)}" title="Double-click to open details">
            <div class="kanban-card-top">
              <strong class="company-name">${escapeHtml(job.company)}</strong>
              <div class="kanban-card-tools">
                <span class="stars">${renderStars(job.priority)}</span>
                <button type="button" class="kanban-card-delete" data-delete-id="${escapeHtml(job.id)}" title="Delete job" aria-label="Delete ${escapeHtml(job.company)}">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M18 6 6 18"></path>
                    <path d="m6 6 12 12"></path>
                  </svg>
                </button>
              </div>
            </div>
            ${job.companySector ? `<div class="company-sector">${escapeHtml(job.companySector)}</div>` : ''}
            <div class="kanban-card-title">${escapeHtml(job.role)}</div>
            ${atsCardHtml ? `<div class="kanban-ats-row">${atsCardHtml}</div>` : ''}
            <div class="kanban-card-meta-row">
              <span class="track-badge" style="background:${ts.bg};color:${ts.fg}">${escapeHtml(job.track)}</span>
              ${
                job.deadline && job.deadline !== 'Rolling'
                  ? `<span class="kanban-deadline">${escapeHtml(job.deadline)}</span>`
                  : ''
              }
            </div>
            <div class="kanban-card-footer">
              <span>${escapeHtml(job.location)}</span>
              <div class="kanban-card-links">
                ${
                  job.url
                    ? `<a class="link-btn" href="${escapeHtml(job.url)}" target="_blank" rel="noopener">Open</a>`
                    : ''
                }
                <button type="button" class="link-btn" data-edit-id="${escapeHtml(job.id)}">Edit</button>
              </div>
            </div>
          </div>`;
        })
        .join('');

      return `
      <div class="kanban-col" data-drop-status="${escapeHtml(col.key)}">
        <div class="kanban-col-header">
          <h3>${escapeHtml(col.title)}</h3>
          <span class="kanban-count">${colJobs.length}</span>
        </div>
        ${cardsHtml || '<p class="muted-text kanban-empty">No jobs</p>'}
      </div>`;
    }).join('');

    el.kanbanView.innerHTML = `${trashHtml}<div class="kanban-columns">${columnsHtml}</div>`;

    el.kanbanView.querySelectorAll('.kanban-card').forEach((card) => {
      card.addEventListener('dblclick', (e) => {
        if (e.target.closest('button, a')) return;
        const job = getAllJobs().find((j) => j.id === card.dataset.jobId);
        if (job) openModal(job);
      });
      card.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', card.dataset.jobId);
        card.classList.add('is-dragging');
      });
      card.addEventListener('dragend', () => {
        card.classList.remove('is-dragging');
      });
    });

    el.kanbanView.querySelectorAll('[data-delete-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteJob(btn.dataset.deleteId);
        render();
      });
    });

    const btnUndo = document.getElementById('btnUndoDelete');
    if (btnUndo) {
      btnUndo.addEventListener('click', restoreLastDeletedJob);
    }

    const btnPurge = document.getElementById('btnPurgeDiscarded');
    if (btnPurge) {
      btnPurge.addEventListener('click', () => {
        const toRemove = jobs.filter((j) => ['Rejected', 'Discarded'].includes(j.status));
        toRemove.forEach((j) => deleteJob(j.id));
        lastDeletedJob = null;
        render();
      });
    }

    const trashZone = document.getElementById('kanbanTrashZone');
    if (trashZone) {
      trashZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        trashZone.classList.add('drag-over');
      });
      trashZone.addEventListener('dragleave', () => trashZone.classList.remove('drag-over'));
      trashZone.addEventListener('drop', (e) => {
        e.preventDefault();
        trashZone.classList.remove('drag-over');
        const id = e.dataTransfer.getData('text/plain');
        if (id) {
          deleteJob(id);
          render();
        }
      });
    }

    el.kanbanView.querySelectorAll('.kanban-col').forEach((col) => {
      col.addEventListener('dragover', (e) => {
        e.preventDefault();
        col.classList.add('drag-over');
      });
      col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
      col.addEventListener('drop', (e) => {
        e.preventDefault();
        col.classList.remove('drag-over');
        const id = e.dataTransfer.getData('text/plain');
        const targetStatus = col.dataset.dropStatus;
        if (id && targetStatus) {
          updateJobStatus(id, targetStatus);
        }
      });
    });
  }

  function render() {
    const allJobs = getAllJobs();
    const filteredJobs = getFilteredJobs(allJobs);

    const hasActiveFilters = Boolean(
      state.search.trim() ||
        state.track !== 'ALL' ||
        state.region !== 'ALL' ||
        state.hub !== 'ALL' ||
        state.status !== 'ALL'
    );
    if (el.btnToolbarClear) {
      el.btnToolbarClear.classList.toggle('hidden', !hasActiveFilters);
    }

    renderKPIs(allJobs, filteredJobs);
    renderAnalytics(allJobs);
    renderTrackPills(allJobs);

    const isTable = state.view === 'table';
    if (el.viewTableBtn) {
      el.viewTableBtn.classList.toggle('active', isTable);
      el.viewTableBtn.setAttribute('aria-selected', String(isTable));
    }
    if (el.viewKanbanBtn) {
      el.viewKanbanBtn.classList.toggle('active', !isTable);
      el.viewKanbanBtn.setAttribute('aria-selected', String(!isTable));
    }

    if (isTable) {
      el.tableView.classList.remove('hidden');
      el.kanbanView.classList.add('hidden');
      renderTable(filteredJobs);
    } else {
      el.tableView.classList.add('hidden');
      el.kanbanView.classList.remove('hidden');
      renderKanban(filteredJobs);
    }
  }

  // Modal helpers
  function openModal(job = null) {
    if (job) {
      el.modalTitle.textContent = `${job.company} — Job Details`;
      el.fId.value = job.id;
      el.fCompany.value = job.company || '';
      el.fCompanySector.value = job.companySector || '';
      el.fRole.value = job.role || '';
      el.fTrack.value = TRACKS.includes(job.track) ? job.track : TRACKS[0];
      el.fRegion.value = REGION_DEFS.some((r) => r.name === job.region) ? job.region : REGION_DEFS[0].name;
      el.fLocation.value = job.location || '';
      el.fStartWindow.value = job.startWindow || DEFAULT_START_WINDOW;
      el.fStatus.value = STATUS_OPTIONS.includes(job.status) ? job.status : STATUS_OPTIONS[0];
      el.fPriority.value = String(job.priority || 4);
      el.fDateApplied.value = job.dateApplied || '';
      el.fDeadline.value = job.deadline || '';
      el.fUrl.value = job.url || '';
      el.fNextStep.value = job.nextStep || '';
      if (el.fAtsKeywords) el.fAtsKeywords.value = (job.atsKeywords || []).join(', ');
      el.fTags.value = (job.tags || []).join(', ');
      el.fNotes.value = job.notes || '';
      el.btnDeleteOffer.classList.remove('hidden');
      if (el.offerSealBadge) {
        el.offerSealBadge.classList.toggle('hidden', job.status !== 'Offer');
      }
      if (job.url) {
        el.btnOpenLinkModal.href = job.url;
        el.btnOpenLinkModal.classList.remove('hidden');
      } else {
        el.btnOpenLinkModal.classList.add('hidden');
      }
    } else {
      el.modalTitle.textContent = 'Add New Job';
      el.offerForm.reset();
      el.fId.value = '';
      el.fStartWindow.value = DEFAULT_START_WINDOW;
      el.fPriority.value = '4';
      el.btnDeleteOffer.classList.add('hidden');
      if (el.offerSealBadge) {
        el.offerSealBadge.classList.add('hidden');
      }
      el.btnOpenLinkModal.classList.add('hidden');
    }
    el.modalBackdrop.classList.remove('hidden');
  }

  function closeModal() {
    el.modalBackdrop.classList.add('hidden');
  }

  // Exports
  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportCSV() {
    const jobs = getAllJobs();
    const headers = [
      'Company',
      'Sector',
      'Role',
      'Track',
      'Location',
      'Region',
      'Start_Window',
      'Status',
      'Date_Applied',
      'Deadline',
      'Next_Step',
      'URL',
      'ATS_Keywords',
      'Notes'
    ];
    const csvCell = (val) => `"${String(val || '').replace(/"/g, '""')}"`;
    const rows = jobs.map((j) =>
      [
        j.company,
        j.companySector,
        j.role,
        j.track,
        j.location,
        j.region,
        j.startWindow,
        j.status,
        j.dateApplied,
        j.deadline,
        j.nextStep,
        j.url,
        (j.atsKeywords || []).join('; '),
        j.notes
      ]
        .map(csvCell)
        .join(',')
    );
    downloadFile('tracker.csv', [headers.join(','), ...rows].join('\n'), 'text/csv;charset=utf-8;');
  }

  function exportJSON() {
    const jobs = getAllJobs();
    downloadFile('jobs.json', JSON.stringify(jobs, null, 2), 'application/json');
  }

  function exportBackupState() {
    const payload = {
      format: BACKUP_FORMAT,
      version: 1,
      exportedAt: new Date().toISOString(),
      storage: {
        overrides: loadJSON(STORAGE_OVERRIDES, {}),
        custom: loadJSON(STORAGE_CUSTOM, []),
        deleted: loadJSON(STORAGE_DELETED, []),
        theme: localStorage.getItem(STORAGE_THEME) || 'dark'
      }
    };
    const stamp = new Date().toISOString().slice(0, 10);
    downloadFile(`${BACKUP_FORMAT}-${stamp}.json`, JSON.stringify(payload, null, 2), 'application/json');
  }

  function restoreBackupState(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || ''));
        if (
          !data ||
          data.format !== BACKUP_FORMAT ||
          !data.storage ||
          typeof data.storage !== 'object'
        ) {
          alert(`This file is not a valid backup for ${CFG.title || 'Jobs Tracker'}.`);
          return;
        }

        const { overrides, custom, deleted, theme } = data.storage;
        const isPlainObject = overrides && typeof overrides === 'object' && !Array.isArray(overrides);
        if (!isPlainObject || !Array.isArray(custom) || !Array.isArray(deleted)) {
          alert('Invalid backup structure (missing overrides, custom, or deleted).');
          return;
        }

        const overridesCount = Object.keys(overrides).length;
        const msg =
          `Restore this backup and overwrite your current local state?\n\n` +
          `- Edited base jobs: ${overridesCount}\n` +
          `- Manual jobs: ${custom.length}\n` +
          `- Deleted jobs: ${deleted.length}`;

        if (!confirm(msg)) return;

        saveJSON(STORAGE_OVERRIDES, overrides);
        saveJSON(STORAGE_CUSTOM, custom);
        saveJSON(STORAGE_DELETED, deleted);
        applyTheme(theme === 'light' ? 'light' : 'dark');
        lastDeletedJob = null;
        render();
        alert('Backup restored successfully.');
      } catch {
        alert('Could not read the backup JSON file.');
      }
    };
    reader.readAsText(file, 'UTF-8');
  }

  // Theme
  const ICON_SUN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg>';
  const ICON_MOON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    el.btnTheme.innerHTML = theme === 'dark' ? ICON_SUN : ICON_MOON;
    localStorage.setItem(STORAGE_THEME, theme);
  }

  // Event bindings
  if (el.searchInput) {
    el.searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      render();
    });
  }

  if (el.regionFilter) {
    el.regionFilter.addEventListener('change', (e) => {
      state.region = e.target.value;
      state.hub = 'ALL';
      render();
    });
  }

  if (el.statusFilter) {
    el.statusFilter.addEventListener('change', (e) => {
      state.status = e.target.value;
      render();
    });
  }

  if (el.sortSelect) {
    el.sortSelect.addEventListener('change', (e) => {
      state.sort = e.target.value;
      render();
    });
  }

  if (el.trackPills) {
    el.trackPills.addEventListener('click', (e) => {
      const btn = e.target.closest('.pill');
      if (!btn) return;
      state.track = btn.dataset.track;
      render();
    });
  }

  if (el.viewTableBtn) {
    el.viewTableBtn.addEventListener('click', () => {
      state.view = 'table';
      el.viewTableBtn.classList.add('active');
      if (el.viewKanbanBtn) el.viewKanbanBtn.classList.remove('active');
      render();
    });
  }

  if (el.viewKanbanBtn) {
    el.viewKanbanBtn.addEventListener('click', () => {
      state.view = 'kanban';
      el.viewKanbanBtn.classList.add('active');
      if (el.viewTableBtn) el.viewTableBtn.classList.remove('active');
      render();
    });
  }

  function clearAllFilters() {
    state = { ...state, search: '', track: 'ALL', region: 'ALL', hub: 'ALL', status: 'ALL' };
    if (el.searchInput) el.searchInput.value = '';
    if (el.regionFilter) el.regionFilter.value = 'ALL';
    if (el.statusFilter) el.statusFilter.value = 'ALL';
    render();
  }

  el.btnClearFilters.addEventListener('click', clearAllFilters);
  if (el.btnToolbarClear) {
    el.btnToolbarClear.addEventListener('click', clearAllFilters);
  }

  document.querySelectorAll('.kpi-card[data-kpi-status]').forEach((card) => {
    card.addEventListener('click', () => {
      const targetStatus = card.dataset.kpiStatus;
      if (targetStatus === 'ALL') {
        state.status = 'ALL';
      } else {
        state.status = state.status === targetStatus ? 'ALL' : targetStatus;
      }
      if (el.statusFilter) el.statusFilter.value = state.status;
      render();
    });
  });

  el.trackBars.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter-track]');
    if (!btn) return;
    const track = btn.dataset.filterTrack;
    state.track = state.track === track ? 'ALL' : track;
    render();
  });

  el.regionBars.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter-region]');
    if (!btn) return;
    const region = btn.dataset.filterRegion;
    state.region = state.region === region ? 'ALL' : region;
    state.hub = 'ALL';
    if (el.regionFilter) el.regionFilter.value = state.region;
    render();
  });

  if (el.hubMapPins) {
    el.hubMapPins.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-hub-key]');
      if (!btn) return;
      const key = btn.dataset.hubKey;
      state.hub = state.hub === key ? 'ALL' : key;
      if (state.hub !== 'ALL') {
        state.region = 'ALL';
        if (el.regionFilter) el.regionFilter.value = 'ALL';
      }
      render();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!el.importModalBackdrop.classList.contains('hidden')) {
        closeImportModal();
        return;
      }
      if (!el.modalBackdrop.classList.contains('hidden')) {
        closeModal();
        return;
      }
    }
    if (e.key === '/' && el.searchInput) {
      const active = document.activeElement;
      const isTyping =
        active &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.tagName === 'SELECT' ||
          active.isContentEditable);
      const modalOpen =
        !el.modalBackdrop.classList.contains('hidden') ||
        !el.importModalBackdrop.classList.contains('hidden');
      if (!isTyping && !modalOpen) {
        e.preventDefault();
        el.searchInput.focus();
        el.searchInput.select();
      }
    }
  });

  document.addEventListener('change', (e) => {
    const sel = e.target.closest('[data-status-id]');
    if (sel) {
      updateJobStatus(sel.dataset.statusId, sel.value);
    }
  });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-edit-id]');
    if (btn) {
      const job = getAllJobs().find((j) => j.id === btn.dataset.editId);
      if (job) openModal(job);
    }
  });

  el.btnAddOffer.addEventListener('click', () => openModal(null));
  el.btnCloseModal.addEventListener('click', closeModal);
  el.modalBackdrop.addEventListener('click', (e) => {
    if (e.target === el.modalBackdrop) closeModal();
  });

  el.offerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const existingId = el.fId.value;
    const allJobs = getAllJobs();
    const existing = existingId ? allJobs.find((j) => j.id === existingId) : null;

    const job = {
      id: existingId || `custom-${Date.now()}`,
      company: el.fCompany.value.trim(),
      companySector: el.fCompanySector.value.trim(),
      role: el.fRole.value.trim(),
      track: el.fTrack.value,
      region: el.fRegion.value,
      location: el.fLocation.value.trim(),
      startWindow: el.fStartWindow.value.trim() || DEFAULT_START_WINDOW,
      status: el.fStatus.value,
      priority: Number(el.fPriority.value) || 4,
      dateAdded: existing?.dateAdded || new Date().toISOString().slice(0, 10),
      dateApplied: el.fDateApplied.value || '',
      deadline: el.fDeadline.value.trim(),
      nextStep: el.fNextStep.value.trim(),
      url: el.fUrl.value.trim(),
      atsKeywords: el.fAtsKeywords
        ? el.fAtsKeywords.value
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean)
        : existing?.atsKeywords || [],
      tags: el.fTags.value
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      notes: el.fNotes.value.trim()
    };

    upsertJob(job);
    closeModal();
    render();
  });

  el.btnDeleteOffer.addEventListener('click', () => {
    const id = el.fId.value;
    if (!id) return;
    if (confirm('Are you sure you want to delete this job from the dashboard?')) {
      deleteJob(id);
      closeModal();
      render();
    }
  });

  el.btnExportCsv.addEventListener('click', exportCSV);
  el.btnExportJson.addEventListener('click', exportJSON);

  // Batch JSON Import
  const IMPORT_SCHEMA_EXAMPLE = JSON.stringify(
    [
      {
        company: 'Company Name',
        companySector: 'Very short sector description',
        role: 'Exact job title',
        track: TRACKS.join(' | '),
        location: 'City / Country / Remote',
        region: REGION_DEFS.map((r) => r.name).join(' | '),
        startWindow: DEFAULT_START_WINDOW,
        priority: 5,
        deadline: 'Rolling',
        nextStep: 'Review requirements and apply',
        url: 'https://direct-link-to-job-posting',
        atsKeywords: ['Keyword 1', 'Keyword 2', 'Keyword 3'],
        tags: ['Full-time', '0 YoE'],
        notes: 'Optional notes'
      }
    ],
    null,
    2
  );

  if (el.importSchemaPreview) {
    el.importSchemaPreview.textContent = IMPORT_SCHEMA_EXAMPLE;
  }

  function showImportFeedback(message, type) {
    el.importFeedback.textContent = message;
    el.importFeedback.className = `import-feedback ${type}`;
  }

  function openImportModal() {
    el.importFeedback.className = 'import-feedback hidden';
    el.importFeedback.textContent = '';
    el.importFileInput.value = '';
    el.importModalBackdrop.classList.remove('hidden');
  }

  function closeImportModal() {
    el.importModalBackdrop.classList.add('hidden');
  }

  function normalizeUrlKey(url) {
    return String(url || '')
      .trim()
      .toLowerCase()
      .replace(/\/+$/, '');
  }

  function normalizePairKey(company, role) {
    return `${String(company || '').trim().toLowerCase()}::${String(role || '').trim().toLowerCase()}`;
  }

  function inferRegion(rawRegion, rawLocation) {
    if (REGION_DEFS.some((r) => r.name === rawRegion)) return rawRegion;
    const loc = String(rawLocation || '');
    for (const def of REGION_DEFS) {
      if (def.match && def.match.test(loc)) return def.name;
    }
    return REGION_DEFS[0].name;
  }

  function normalizeImportedOffer(raw, index) {
    if (!raw || typeof raw !== 'object') return null;
    const company = String(raw.company || '').trim();
    const role = String(raw.role || raw.title || '').trim();
    if (!company || !role) return null;

    const rawTrack = String(raw.track || '').trim();
    const track = TRACKS.includes(rawTrack) ? rawTrack : TRACKS[0];
    const location = String(raw.location || 'Remote').trim();
    const region = inferRegion(raw.region, location);
    const rawStatus = String(raw.status || 'New').trim();
    const status = STATUS_OPTIONS.includes(rawStatus) ? rawStatus : 'New';
    const priority = Math.max(1, Math.min(5, Number(raw.priority) || 4));
    const url = String(raw.url || raw.jobUrl || raw.job_url || raw.link || '').trim();
    const atsKeywords = Array.isArray(raw.atsKeywords)
      ? raw.atsKeywords.map((k) => String(k).trim()).filter(Boolean)
      : String(raw.atsKeywords || '')
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean);
    const tags = Array.isArray(raw.tags)
      ? raw.tags.map((t) => String(t).trim()).filter(Boolean)
      : String(raw.tags || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);

    const slug = `${company}-${role}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);

    return {
      id: String(raw.id || '').trim() || `import-${slug}-${Date.now()}-${index}`,
      company,
      companySector: String(raw.companySector || raw.sector || '').trim(),
      role,
      track,
      location,
      region,
      startWindow: String(raw.startWindow || DEFAULT_START_WINDOW).trim(),
      status,
      priority,
      dateAdded: String(raw.dateAdded || new Date().toISOString().slice(0, 10)).trim(),
      dateApplied: String(raw.dateApplied || '').trim(),
      deadline: String(raw.deadline || 'Rolling').trim(),
      nextStep: String(raw.nextStep || '').trim(),
      url,
      atsKeywords,
      tags,
      notes: String(raw.notes || '').trim()
    };
  }

  function handleBatchImport() {
    const rawText = el.importJsonInput.value.trim();
    if (!rawText) {
      showImportFeedback('Paste JSON or upload a .json file before importing.', 'error');
      return;
    }

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (err) {
      showImportFeedback(`Invalid JSON: ${err.message}`, 'error');
      return;
    }

    let items = [];
    if (Array.isArray(parsed)) {
      items = parsed;
    } else if (parsed && Array.isArray(parsed.jobs)) {
      items = parsed.jobs;
    } else if (parsed && Array.isArray(parsed.offers)) {
      items = parsed.offers;
    } else if (parsed && typeof parsed === 'object') {
      items = [parsed];
    }

    if (items.length === 0) {
      showImportFeedback('No job entries found inside the JSON.', 'error');
      return;
    }

    const existingJobs = getAllJobs();
    const byId = new Map(existingJobs.map((j) => [j.id, j]));
    const byUrl = new Map(
      existingJobs.filter((j) => normalizeUrlKey(j.url)).map((j) => [normalizeUrlKey(j.url), j])
    );
    const byPair = new Map(existingJobs.map((j) => [normalizePairKey(j.company, j.role), j]));
    const overwriteDupes = el.importOverwriteDupes.checked;

    const deletedSet = new Set(loadJSON(STORAGE_DELETED, []));
    let added = 0;
    let updated = 0;
    let skipped = 0;
    let invalid = 0;

    items.forEach((rawItem, idx) => {
      const offer = normalizeImportedOffer(rawItem, idx);
      if (!offer) {
        invalid += 1;
        return;
      }

      const existing =
        byId.get(offer.id) ||
        (normalizeUrlKey(offer.url) ? byUrl.get(normalizeUrlKey(offer.url)) : null) ||
        byPair.get(normalizePairKey(offer.company, offer.role));

      if (existing) {
        if (overwriteDupes) {
          const merged = {
            ...existing,
            ...offer,
            id: existing.id,
            status: existing.status,
            dateApplied: existing.dateApplied || offer.dateApplied
          };
          upsertJob(merged);
          deletedSet.delete(merged.id);
          updated += 1;
        } else {
          skipped += 1;
        }
        return;
      }

      upsertJob(offer);
      deletedSet.delete(offer.id);
      byId.set(offer.id, offer);
      if (normalizeUrlKey(offer.url)) byUrl.set(normalizeUrlKey(offer.url), offer);
      byPair.set(normalizePairKey(offer.company, offer.role), offer);
      added += 1;
    });

    saveJSON(STORAGE_DELETED, [...deletedSet]);
    render();

    const parts = [`${added} added`];
    if (updated > 0) parts.push(`${updated} updated`);
    if (skipped > 0) parts.push(`${skipped} duplicates skipped`);
    if (invalid > 0) parts.push(`${invalid} invalid (missing company/role)`);

    showImportFeedback(`Import complete: ${parts.join(' · ')}.`, added > 0 || updated > 0 ? 'success' : 'error');
    if (added > 0 || updated > 0) {
      el.importJsonInput.value = '';
    }
  }

  el.btnImportJson.addEventListener('click', openImportModal);
  el.btnCloseImportModal.addEventListener('click', closeImportModal);
  el.btnCancelImport.addEventListener('click', closeImportModal);
  el.importModalBackdrop.addEventListener('click', (e) => {
    if (e.target === el.importModalBackdrop) closeImportModal();
  });
  el.btnConfirmImport.addEventListener('click', handleBatchImport);

  el.importFileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      el.importJsonInput.value = String(reader.result || '');
      showImportFeedback(`Loaded file "${file.name}". Click "Import Jobs" to confirm.`, 'success');
    };
    reader.readAsText(file, 'UTF-8');
  });

  el.btnCopySchema.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(IMPORT_SCHEMA_EXAMPLE);
      showImportFeedback('JSON template copied to clipboard.', 'success');
    } catch {
      showImportFeedback('Could not copy automatically; expand "View supported fields".', 'error');
    }
  });

  el.btnTheme.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  el.btnBackupState.addEventListener('click', exportBackupState);

  el.btnRestoreState.addEventListener('click', () => {
    el.restoreBackupInput.value = '';
    el.restoreBackupInput.click();
  });

  el.restoreBackupInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) restoreBackupState(file);
  });

  el.btnResetLocal.addEventListener('click', () => {
    if (confirm('Reset local browser changes and reload only data/jobs.js?')) {
      localStorage.removeItem(STORAGE_OVERRIDES);
      localStorage.removeItem(STORAGE_CUSTOM);
      localStorage.removeItem(STORAGE_DELETED);
      render();
    }
  });

  // Init subtle 3D tilt (emblem, offer seal, empty state, clickable map)
  if (window.Jobs3D && window.Jobs3D.initTilt) {
    window.Jobs3D.initTilt(document);
  }

  if (el.fStatus && el.offerSealBadge) {
    el.fStatus.addEventListener('change', () => {
      el.offerSealBadge.classList.toggle('hidden', el.fStatus.value !== 'Offer');
    });
  }

  // Init
  applyConfig();
  applyTheme(localStorage.getItem(STORAGE_THEME) || 'dark');
  render();
})();
