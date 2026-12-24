/**
 * Main Dashboard Configuration — Customize your job tracker here.
 * You do not need to edit index.html or app.js to adapt tracks, regions, titles, or map hubs.
 */
window.APP_CONFIG = {
  // Project identity
  title: 'Jobs Tracker',
  subtitle: 'Customizable start window and locations · Edit dashboard/config.js',
  offerGoalLabel: 'Target Goal',
  defaultStartWindow: 'Q3 2027',

  // Unique localStorage prefix (prevents collisions if you keep multiple copies open)
  storagePrefix: 'jobtracker_v1',

  // Filename prefix for exported local backups
  backupFormat: 'jobtracker-backup',

  // Target tracks / role categories (add, remove, or rename freely)
  // CSS color tokens available in tokens.css: --track-ai-*, --track-fde-*, --track-hw-*,
  // --track-tel-*, --track-pm-*, --track-fin-*, --track-con-*, --track-default-*
  tracks: [
    { name: 'AI / Data', bg: 'var(--track-ai-bg)', fg: 'var(--track-ai-fg)', bar: 'var(--track-ai-bar)' },
    { name: 'Software / Eng', bg: 'var(--track-fde-bg)', fg: 'var(--track-fde-fg)', bar: 'var(--track-fde-bar)' },
    { name: 'Hardware / Electronics', bg: 'var(--track-hw-bg)', fg: 'var(--track-hw-fg)', bar: 'var(--track-hw-bar)' },
    { name: 'Telecom / Networks', bg: 'var(--track-tel-bg)', fg: 'var(--track-tel-fg)', bar: 'var(--track-tel-bar)' },
    { name: 'Product / UX', bg: 'var(--track-pm-bg)', fg: 'var(--track-pm-fg)', bar: 'var(--track-pm-bar)' },
    { name: 'Fintech / Business', bg: 'var(--track-fin-bg)', fg: 'var(--track-fin-fg)', bar: 'var(--track-fin-bar)' },
    { name: 'Consulting', bg: 'var(--track-con-bg)', fg: 'var(--track-con-fg)', bar: 'var(--track-con-bar)' }
  ],

  // Two high-level region buckets (e.g. "Local" vs "International", or "On-site" vs "Remote")
  regions: [
    { name: 'Local', color: 'var(--color-accent)', cssClass: 'region-cat', match: /local|barcelona|madrid|valencia|bilbao|catalonia/i },
    { name: 'International', color: 'var(--color-cool)', cssClass: 'region-eu', match: /./ }
  ],

  // Set showMap: false to hide the interactive 3D hub map
  showMap: true,

  // Interactive 3D map pins (x/y coordinates as percentages over assets/3d/region-relief.jpg)
  mapHubs: [
    { key: 'BCN', label: 'Barcelona', x: 47, y: 71, isCat: true, match: /barcelona|catalonia|sant cugat|girona|tarragona|lleida/i },
    { key: 'UK', label: 'UK', x: 44, y: 36, match: /london|cambridge|manchester|\buk\b/i },
    { key: 'IE', label: 'Dublin', x: 30, y: 31, match: /dublin|ireland/i },
    { key: 'NL', label: 'NL', x: 58, y: 33, match: /amsterdam|delft|rotterdam|eindhoven|\bnl\b|netherlands/i },
    { key: 'FR', label: 'Paris', x: 47, y: 50, match: /paris|france/i },
    { key: 'CH', label: 'Switzerland', x: 62, y: 54, match: /geneva|zurich|switzerland/i },
    { key: 'DE', label: 'Germany', x: 74, y: 45, match: /munich|berlin|germany/i },
    { key: 'SE', label: 'Stockholm', x: 67, y: 17, match: /stockholm|sweden/i }
  ],

  // Available application statuses
  statuses: [
    { value: 'New', label: 'To Review (New)' },
    { value: 'Saved', label: 'Saved' },
    { value: 'Applied', label: 'Applied' },
    { value: 'OA / Assessment', label: 'OA / Assessment' },
    { value: 'Interview', label: 'Interview' },
    { value: 'Final Round', label: 'Final Round' },
    { value: 'Offer', label: 'Offer' },
    { value: 'Rejected', label: 'Rejected' },
    { value: 'Discarded', label: 'Discarded' }
  ],

  // Kanban board columns
  kanbanColumns: [
    { key: 'New', title: 'To Review', statuses: ['New'] },
    { key: 'Saved', title: 'Saved', statuses: ['Saved'] },
    { key: 'Applied', title: 'Applied', statuses: ['Applied'] },
    { key: 'Interview', title: 'OA / Interviews', statuses: ['OA / Assessment', 'Interview', 'Final Round'] },
    { key: 'Offer', title: 'Offers', statuses: ['Offer'] },
    { key: 'Discarded', title: 'Discarded', statuses: ['Rejected', 'Discarded'] }
  ]
};
