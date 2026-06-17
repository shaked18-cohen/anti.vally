/* ═══════════════════════════════════════════════════════════
   TOWN (עיירה) – APP.JS
   Full interactive prototype: navigation, game loops,
   offline pass-the-phone flow, online chat & voting.
═══════════════════════════════════════════════════════════ */

'use strict';

// ════════════════════════════════════════
// CONSTANTS & ROLE DEFINITIONS
// ════════════════════════════════════════
const ROLES = {
  killer:   { key:'killer',   nameHe:'רוצח',          emoji:'🔪', icon:'🕷️', desc:'מסמן קורבן בכל לילה.',                          xp:30,  align:'evil',    color:'var(--color-red-killer)' },
  sheriff:  { key:'sheriff',  nameHe:'שריף',          emoji:'🛡️', icon:'🕵️', desc:'צד את הרוצח. זהירות לא לפגוע בחף מפשע!',         xp:25,  align:'good',    color:'var(--color-teal-sheriff)' },
  jester:   { key:'jester',   nameHe:'ליצן',          emoji:'🃏', icon:'🤡', desc:'גרמו לשאר להצביע נגדכם ביום כדי לנצח!',          xp:50,  align:'neutral', color:'var(--color-purple-jester)' },
  boomerang:{ key:'boomerang',nameHe:'בומרנג',         emoji:'🪃', icon:'🔄', desc:'בפעם הראשונה שמצביעים להדיח אותך, הקולות חוזרים.',xp:20,  align:'neutral', color:'var(--color-orange-boomerang)', premium:true },
  scales:   { key:'scales',   nameHe:'אלת הצדק',      emoji:'⚖️', icon:'🏛️', desc:'שוברת שיוויון בהצבעות ביום.',                    xp:20,  align:'good',    color:'var(--color-teal-sheriff)' },
  ghost:    { key:'ghost',    nameHe:'ניתוח רפאים',   emoji:'👻', icon:'📋', desc:'ממשיכה להצביע חשאית גם לאחר שמתה.',              xp:25,  align:'good',    color:'var(--color-grey-ghost)' },
  avenger:  { key:'avenger',  nameHe:'הנוקמת',        emoji:'⚡', icon:'💥', desc:'אם מודחת, לוקחת שחקן אחד איתה לקבר.',            xp:30,  align:'neutral', color:'var(--color-rose-lovers)' },
  lovers:   { key:'lovers',   nameHe:'מאהבים',        emoji:'💕', icon:'❤️', desc:'קשר סודי – אם אחד מת, השני מת מיד מרוב צער.',   xp:20,  align:'neutral', color:'var(--color-rose-lovers)',  premium:true },
  thief:    { key:'thief',    nameHe:'שודד',          emoji:'🎩', icon:'🃏', desc:'קם בלילה לבחור בכרטיסים לגניבה.',                xp:20,  align:'neutral', color:'var(--color-orange-boomerang)' },
  villager: { key:'villager', nameHe:'אזרח',          emoji:'🏘️', icon:'👤', desc:'מנסים לאתר את הרוצח ולהדיח אותו ביום.',          xp:10,  align:'good',    color:'hsl(140,50%,40%)' },
};

const ROOM_FLAGS = ['🇮🇱','🇺🇸','🇬🇧','🇩🇪','🇫🇷','🇪🇸','🇷🇺'];

const SAMPLE_ROOMS = [
  { owner:'Avni 33',   players:3,  maxPlayers:8, flag:'🇮🇱', started:false },
  { owner:'Chen L.',   players:1,  maxPlayers:6, flag:'🇮🇱', started:false },
  { owner:'David',     players:5,  maxPlayers:8, flag:'🇬🇧', started:false },
  { owner:'Maria',     players:2,  maxPlayers:8, flag:'🇪🇸', started:false },
  { owner:'Liam',      players:8,  maxPlayers:8, flag:'🇺🇸', started:true  },
  { owner:'Sofia',     players:4,  maxPlayers:10,flag:'🇷🇺', started:false },
];

const FRIEND_REQUESTS = [
  { id:'req1', name:'טומי162', avatar:'T', level:3 },
  { id:'req2', name:'Yairsat11', avatar:'Y', level:0 },
  { id:'req3', name:'6065', avatar:'?', level:4 },
];

const FRIEND_LIST = [
  { name:'Noam Salem',   avatar:'N', level:7, gamesPlayed:49, online:false, lastSeen:'לפני יומיים' },
  { name:'Moti Vaknin M',avatar:'M', level:6, gamesPlayed:82, online:true,  lastSeen:'מחובר/ת' },
  { name:'נחוראי',        avatar:'נ', level:6, gamesPlayed:69, online:false, lastSeen:'לפני יומיים' },
  { name:'Sagiv11',      avatar:'S', level:5, gamesPlayed:44, online:true,  lastSeen:'מחובר/ת' },
  { name:'אלון גל',      avatar:'א', level:4, gamesPlayed:31, online:false, lastSeen:'לפני שבוע' },
];

const LEADERBOARD = [
  { name:'גיל מ.',    avatar:'ג', xp:1240 },
  { name:'שקד-מוטי', avatar:'מ', xp:1080 },
  { name:'אלון',      avatar:'א', xp:920  },
  { name:'Noam S.',  avatar:'N', xp:850  },
  { name:'מרחב',     avatar:'מ', xp:760  },
  { name:'Chen L.',  avatar:'C', xp:680  },
  { name:'Sagiv11',  avatar:'S', xp:530  },
];

const BOT_NAMES = ['מוטי','אלון','שחף','גיל','מרחב','מחייו','לילי','רותם','דני','מאיה'];
const BOT_MESSAGES = [
  'אני לא חושב שהשחקן הזה במקום הנכון.',
  'אתם ראיתם את המבט של {player}?!',
  'אני סתם ליצן!',
  'Doraemon bro 😅',
  'חשוד לי מאוד...',
  'אל תסתכלו עליי, אני אזרח רגיל',
  'זה בטוח {player}!',
  'אני לא בטוח, בואו נחשוב שוב',
  'בואו נצביע על {player}',
  'אין לי מה להסתיר 🙂',
];

// ════════════════════════════════════════
// GLOBAL STATE
// ════════════════════════════════════════
const state = {
  currentScreen: 'screen-home',
  prevScreen: null,
  mode: null,           // 'online' | 'offline'
  friendRequests: [...FRIEND_REQUESTS],

  // Offline game state
  offline: {
    playerCount: 8,
    killerCount: 1,
    specialCount: 0,
    specialRoleCount: 1,
    selectedSpecialRoles: ['sheriff'],
    players: [],        // {name, role, alive, voted}
    currentSetupIdx: 0, // which player is currently picking card
    gamePhase: 'setup', // setup | night | day | over
    round: 1,
    nightActions: {},   // role -> targetIdx
    currentNightRoleIdx: 0,
    nightRoleQueue: [],
    selectedNightTarget: null,
    selectedVoteTarget: null,
    lastVictims: [],
  },

  // Online state
  online: {
    chatMessages: [],
    players: [],
    phase: 'day',
  },
};

// ════════════════════════════════════════
// NAVIGATION
// ════════════════════════════════════════
function _navigateTo(screenId) {
  const current = document.querySelector('.screen.active');
  const next = document.getElementById(screenId);
  if (!next || current?.id === screenId) return;

  state.prevScreen = current?.id || 'screen-home';
  current?.classList.remove('active');
  current?.classList.add('slide-out');
  setTimeout(() => current?.classList.remove('slide-out'), 350);
  next.classList.add('active');
  state.currentScreen = screenId;
}

function goToScreen(screenId) {
  _navigateTo(screenId);
  // Auto-render screen-specific data
  setTimeout(() => {
    switch (screenId) {
      case 'screen-friends':     renderFriends();     break;
      case 'screen-roles':       renderRoles();       break;
      case 'screen-leaderboard': renderLeaderboard(); break;
    }
  }, 50);
}

function goHome() {
  goToScreen('screen-home');
}

function goBack() {
  if (state.prevScreen) goToScreen(state.prevScreen);
  else goHome();
}

function selectMode(mode) {
  state.mode = mode;
  if (mode === 'online') {
    goToScreen('screen-login');
  } else {
    goToScreen('screen-offline-setup');
    renderOfflineSetup();
  }
}

function loginWith(provider) {
  showToast(`מתחבר/ת עם ${provider === 'apple' ? 'Apple 🍎' : 'Google G'}...`);
  setTimeout(() => {
    goToScreen('screen-lobby');
    renderLobby();
  }, 1200);
}

function logout() {
  showToast('התנתקת בהצלחה');
  setTimeout(goHome, 800);
}

// ════════════════════════════════════════
// LOBBY
// ════════════════════════════════════════
function renderLobby() {
  const list = document.getElementById('roomsList');
  if (!list) return;
  list.innerHTML = '';

  const initials = name => name.slice(0,2).toUpperCase();

  SAMPLE_ROOMS.forEach((room, i) => {
    const card = document.createElement('div');
    card.className = 'room-card';
    card.onclick = () => joinRoom(i);
    card.innerHTML = `
      <div class="room-avatar">${initials(room.owner)}</div>
      <div class="room-info">
        <div class="room-owner">${room.owner}</div>
        <div class="room-sub">${room.started ? '🔴 התחיל' : '⏳ ממתין'}</div>
      </div>
      <div class="room-players">${room.players}/${room.maxPlayers}</div>
      <div class="room-flag">${room.flag}</div>
    `;
    list.appendChild(card);
  });
}

function switchLobbyTab(tab) {
  document.getElementById('tabPublic').classList.toggle('active', tab === 'public');
  document.getElementById('tabPrivate').classList.toggle('active', tab === 'private');
  if (tab === 'private') {
    document.getElementById('roomsList').innerHTML = '<div style="color:rgba(255,255,255,0.35);font-size:0.8rem;padding:20px;text-align:center;">אין חדרים פרטיים כרגע</div>';
  } else {
    renderLobby();
  }
}

function joinRoom(idx) {
  const room = SAMPLE_ROOMS[idx];
  if (room.started) { showToast('המשחק כבר התחיל 🚫'); return; }
  showToast(`מצטרף/ת לחדר של ${room.owner}...`);
  setTimeout(() => {
    initOnlineGame();
    goToScreen('screen-online-chat');
  }, 900);
}

function joinByCode() {
  const code = document.getElementById('roomCodeInput').value.trim();
  if (!code) { showToast('הכנס קוד חדר'); return; }
  showToast(`מחפש חדר: ${code}...`);
  setTimeout(() => {
    showToast('חדר לא נמצא');
  }, 1200);
}

function createNewGame() {
  showToast('יוצר משחק חדש... 🎮');
  setTimeout(() => {
    initOnlineGame(true);
    goToScreen('screen-online-chat');
  }, 900);
}

// ════════════════════════════════════════
// FRIENDS
// ════════════════════════════════════════
function renderFriends() {
  renderFriendRequests();
  renderFriendList();
  updateFriendBadge();
}

function renderFriendRequests() {
  const container = document.getElementById('friendRequestsList');
  const section = document.getElementById('friendRequestsSection');
  if (!container) return;

  container.innerHTML = '';
  if (state.friendRequests.length === 0) {
    section.style.display = 'none';
    return;
  }
  section.style.display = '';

  state.friendRequests.forEach(req => {
    const el = document.createElement('div');
    el.className = 'friend-request-item';
    el.id = `req-${req.id}`;
    el.innerHTML = `
      <div class="friend-request-avatar">${req.avatar}</div>
      <div>
        <div class="friend-request-name">${req.name}</div>
        <div class="friend-request-lvl">רמה ${req.level}</div>
      </div>
      <button class="friend-request-action-btn accept" onclick="acceptFriend('${req.id}')">אישור</button>
      <button class="friend-request-action-btn reject" onclick="rejectFriend('${req.id}')">הסרה</button>
    `;
    container.appendChild(el);
  });
}

function renderFriendList() {
  const container = document.getElementById('friendsList');
  if (!container) return;
  container.innerHTML = '';

  FRIEND_LIST.forEach(f => {
    const el = document.createElement('div');
    el.className = 'friend-item';
    el.innerHTML = `
      <div class="friend-avatar-wrap">
        <div class="friend-avatar">${f.avatar}</div>
        ${f.online ? '<div class="friend-online-dot"></div>' : ''}
      </div>
      <div class="friend-info">
        <div class="friend-name">${f.name}</div>
        <div class="friend-meta">
          <span>🎮 ${f.gamesPlayed} משחקים</span>
          <span>${f.online ? '🟢 מחובר' : '⏰ ' + f.lastSeen}</span>
        </div>
      </div>
      <div class="friend-level-badge">${f.level} LV</div>
    `;
    container.appendChild(el);
  });
}

function acceptFriend(id) {
  state.friendRequests = state.friendRequests.filter(r => r.id !== id);
  const el = document.getElementById(`req-${id}`);
  if (el) { el.style.opacity = '0'; el.style.transform = 'translateX(-20px)'; setTimeout(() => renderFriendRequests(), 300); }
  updateFriendBadge();
  showToast('בקשת חברות אושרה ✅');
}

function rejectFriend(id) {
  state.friendRequests = state.friendRequests.filter(r => r.id !== id);
  const el = document.getElementById(`req-${id}`);
  if (el) { el.style.opacity = '0'; setTimeout(() => renderFriendRequests(), 300); }
  updateFriendBadge();
}

function updateFriendBadge() {
  const badge = document.getElementById('friendBadge');
  const countBadge = document.getElementById('friendsCountBadge');
  const count = state.friendRequests.length + FRIEND_LIST.length;
  if (badge) badge.textContent = state.friendRequests.length || '';
  if (badge) badge.style.display = state.friendRequests.length ? '' : 'none';
  if (countBadge) countBadge.textContent = count;
}

// ════════════════════════════════════════
// ROLES PAGE
// ════════════════════════════════════════
function renderRoles() {
  const container = document.getElementById('rolesList');
  if (!container) return;
  container.innerHTML = '';

  const orderedRoles = ['killer','sheriff','jester','boomerang','scales','ghost','avenger','lovers','thief','villager'];
  orderedRoles.forEach(key => {
    const role = ROLES[key];
    const card = document.createElement('div');
    card.className = `role-card role-card-${key}`;
    card.innerHTML = `
      <div class="role-icon-circle role-icon-${key}">
        <span>${role.icon}</span>
        ${role.xp ? `<div class="role-xp-badge">${role.xp} XP</div>` : ''}
      </div>
      <div class="role-text">
        <div class="role-name">${role.emoji} ${role.nameHe}</div>
        <div class="role-desc">${role.desc}</div>
      </div>
      ${role.premium ? '<div class="role-premium-badge">Premium 🌟</div>' : ''}
    `;
    container.appendChild(card);
  });
}

// ════════════════════════════════════════
// LEADERBOARD
// ════════════════════════════════════════
function renderLeaderboard() {
  const podium = document.getElementById('leaderboardPodium');
  const table = document.getElementById('leaderboardTable');
  if (!podium || !table) return;

  const top3 = LEADERBOARD.slice(0, 3);
  const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean); // 2nd, 1st, 3rd
  const rankEmojis = ['🥇','🥈','🥉'];

  podium.innerHTML = podiumOrder.map((p, vi) => {
    const actualRank = vi === 0 ? 1 : vi === 1 ? 0 : 2;
    return `
      <div class="podium-item">
        <div class="podium-avatar ${actualRank === 1 ? 'podium-avatar-2' : actualRank === 2 ? 'podium-avatar-3' : ''}">${p.avatar}</div>
        <div class="podium-rank">${rankEmojis[actualRank]}</div>
        <div class="podium-name">${p.name}</div>
        <div class="podium-xp">${p.xp} XP</div>
      </div>
    `;
  }).join('');

  table.innerHTML = LEADERBOARD.slice(3).map((p, i) => `
    <div class="lb-row ${p.name.includes('מוטי') ? 'highlight' : ''}">
      <div class="lb-rank">#${i+4}</div>
      <div class="lb-avatar">${p.avatar}</div>
      <div class="lb-name">${p.name}</div>
      <div class="lb-xp">${p.xp} XP</div>
    </div>
  `).join('');
}

// ════════════════════════════════════════
// OFFLINE SETUP
// ════════════════════════════════════════
function renderOfflineSetup() {
  updateSetupLabels();
  renderSpecialRoleGrid();
}

function updateSetupLabels() {
  const o = state.offline;
  const villagers = o.playerCount - o.killerCount - o.specialCount - o.specialRoleCount;
  const safeVillagers = Math.max(villagers, 0);

  document.getElementById('playerCountDisplay').textContent = o.playerCount;
  document.getElementById('playerCountSlider').value = o.playerCount;
  document.getElementById('villagerLabel').textContent = `${safeVillagers} אזרחים`;
  document.getElementById('specialLabel').textContent = `${o.specialCount} סמויים`;
  document.getElementById('killerLabel').textContent = `${o.killerCount} רוצח/זאב`;
  document.getElementById('specialRoleLabel').textContent = `${o.specialRoleCount} תפקיד מיוחד`;
}

function onSliderChange(val) {
  state.offline.playerCount = parseInt(val);
  clampRoleCounts();
  updateSetupLabels();
}

function adjustPlayers(delta) {
  state.offline.playerCount = Math.max(4, Math.min(12, state.offline.playerCount + delta));
  clampRoleCounts();
  updateSetupLabels();
}

function adjustRole(type, delta) {
  const o = state.offline;
  if (type === 'killer') {
    o.killerCount = Math.max(0, Math.min(3, o.killerCount + delta));
  } else if (type === 'special') {
    o.specialCount = Math.max(0, Math.min(2, o.specialCount + delta));
  } else if (type === 'specialRole') {
    o.specialRoleCount = Math.max(0, Math.min(4, o.specialRoleCount + delta));
  }
  clampRoleCounts();
  updateSetupLabels();
}

function clampRoleCounts() {
  const o = state.offline;
  const maxNonVillagers = Math.max(0, o.playerCount - 2);
  const total = o.killerCount + o.specialCount + o.specialRoleCount;
  if (total > maxNonVillagers) {
    const excess = total - maxNonVillagers;
    o.specialRoleCount = Math.max(0, o.specialRoleCount - excess);
  }
}

function renderSpecialRoleGrid() {
  const grid = document.getElementById('setupSpecialGrid');
  if (!grid) return;
  const specialRoles = ['sheriff','jester','boomerang','scales','ghost','avenger','lovers','thief'];
  grid.innerHTML = specialRoles.map(key => {
    const role = ROLES[key];
    const selected = state.offline.selectedSpecialRoles.includes(key);
    return `
      <div class="special-role-chip ${selected ? 'selected' : ''}" onclick="toggleSpecialRole('${key}')" id="chip-${key}">
        <span>${role.icon}</span>
        <span>${role.nameHe}</span>
      </div>
    `;
  }).join('');
}

function toggleSpecialRole(key) {
  const arr = state.offline.selectedSpecialRoles;
  const idx = arr.indexOf(key);
  if (idx > -1) arr.splice(idx, 1);
  else arr.push(key);
  renderSpecialRoleGrid();
}

// ════════════════════════════════════════
// OFFLINE GAME – CARD SELECTION FLOW
// ════════════════════════════════════════
function startOfflineGame() {
  const o = state.offline;
  o.players = [];
  o.currentSetupIdx = 0;
  o.gamePhase = 'setup';

  // Build role pool
  const roles = buildRolePool();
  shuffleArray(roles);
  o.assignedRoles = roles;

  // Build grid
  buildCardsGrid();
  goToScreen('screen-offline-cards');
  showCardInstructions(0);
}

function buildRolePool() {
  const o = state.offline;
  const pool = [];
  for (let i = 0; i < o.killerCount; i++) pool.push('killer');
  const chosen = o.selectedSpecialRoles.slice(0, o.specialRoleCount);
  chosen.forEach(r => pool.push(r));
  while (pool.length < o.playerCount) pool.push('villager');
  return pool;
}

function buildCardsGrid() {
  const o = state.offline;
  const grid = document.getElementById('offlineCardsGrid');
  if (!grid) return;
  grid.innerHTML = '';
  for (let i = 0; i < o.playerCount; i++) {
    const card = document.createElement('div');
    card.className = 'offline-card';
    card.id = `card-${i}`;
    card.dataset.idx = i;
    card.onclick = () => onCardClick(i);
    card.innerHTML = `<div class="offline-card-inner">❓</div>`;
    grid.appendChild(card);
  }
  document.getElementById('totalPlayerCount').textContent = o.playerCount;
}

function showCardInstructions(playerIdx) {
  const o = state.offline;
  const instructionsEl = document.getElementById('offlineCardsInstructions');
  instructionsEl.innerHTML = `
    <div class="offline-instructions-modal">
      <div class="offline-instructions-title">שחקן/ית ${playerIdx + 1}</div>
      <div class="offline-instructions-sub">נא לבחור כרטיס</div>
      <span class="hand-icon">👆</span>
      <button class="offline-instructions-btn" onclick="dismissCardInstruction()">הבנתי</button>
    </div>
  `;
  document.getElementById('offlineFooterLabel').innerHTML = `שחקן/ית ${playerIdx + 1} מתוך <span id="totalPlayerCount">${o.playerCount}</span>`;
}

function dismissCardInstruction() {
  document.getElementById('offlineCardsInstructions').innerHTML = '';
}

function onCardClick(idx) {
  const o = state.offline;
  const card = document.getElementById(`card-${idx}`);
  if (!card || card.classList.contains('claimed')) return;
  if (o.currentSetupIdx >= o.playerCount) return;

  // Go to name entry screen for this card
  o._pendingCardIdx = idx;
  document.getElementById('offlineNameLabel').textContent = `שחקן/ית ${o.currentSetupIdx + 1}: הכנס שם`;
  document.getElementById('offlineNameInput').value = '';
  document.getElementById('offlineNameInput').focus();
  goToScreen('screen-offline-name');
}

function confirmPlayerName() {
  const o = state.offline;
  const nameInput = document.getElementById('offlineNameInput');
  const name = nameInput.value.trim();
  if (!name) { showToast('יש להזין שם'); return; }

  const playerIdx = o.currentSetupIdx;
  const roleKey = o.assignedRoles[playerIdx];
  const role = ROLES[roleKey];

  o.players.push({ name, role: roleKey, alive: true, voted: false });

  // Mark card as claimed
  const card = document.getElementById(`card-${o._pendingCardIdx}`);
  if (card) {
    card.classList.add('claimed');
    card.onclick = null;
    card.innerHTML = `<div class="offline-card-inner">${name.slice(0,2).toUpperCase()}</div>`;
  }

  // Show privacy interstitial
  document.getElementById('privacyPlayerName').textContent = name;
  document.getElementById('privacyTitle').innerHTML = `העבירו את הטלפון ל<span id="privacyPlayerName">${name}</span>`;
  goToScreen('screen-offline-privacy');
}

function revealRole() {
  const o = state.offline;
  const player = o.players[o.currentSetupIdx];
  const role = ROLES[player.role];

  document.getElementById('revealPlayerName').textContent = player.name;
  document.getElementById('revealRoleIcon').textContent = role.icon;
  document.getElementById('revealRoleName').textContent = role.nameHe;
  document.getElementById('revealRoleEmoji').textContent = role.emoji;
  document.getElementById('revealRoleDesc').textContent = role.desc;

  const isLast = o.currentSetupIdx === o.playerCount - 1;
  document.getElementById('offlineRevealConfirmBtn').textContent = isLast ? 'התחל משחק!' : 'אישור';
  document.getElementById('offlineRevealHint').textContent = isLast ? '✨ כולם קיבלו תפקיד' : `כסה את הכרטיס והעבר את הטלפון לשחקן/ית ${o.currentSetupIdx + 2}`;

  goToScreen('screen-offline-reveal');
}

function nextPlayerOrStartGame() {
  const o = state.offline;
  o.currentSetupIdx++;

  if (o.currentSetupIdx >= o.playerCount) {
    // All players have their roles → start Night Phase
    startNightPhase();
  } else {
    // Back to card grid, next player
    goToScreen('screen-offline-cards');
    showCardInstructions(o.currentSetupIdx);
  }
}

// ════════════════════════════════════════
// NIGHT PHASE
// ════════════════════════════════════════
function startNightPhase() {
  const o = state.offline;
  o.gamePhase = 'night';
  o.nightActions = {};
  o.selectedNightTarget = null;
  o.currentNightRoleIdx = 0;

  // Build night role queue (only special roles among alive players)
  o.nightRoleQueue = buildNightRoleQueue();

  generateStars();
  renderNightPlayers();
  renderNightLog([]);
  processNextNightRole();
  goToScreen('screen-night');
}

function buildNightRoleQueue() {
  const o = state.offline;
  const specialOrder = ['thief','killer','sheriff','avenger','ghost','jester'];
  const queue = [];
  specialOrder.forEach(roleKey => {
    const hasRole = o.players.some(p => p.role === roleKey && p.alive);
    if (hasRole) queue.push(roleKey);
  });
  return queue;
}

function processNextNightRole() {
  const o = state.offline;
  if (o.currentNightRoleIdx >= o.nightRoleQueue.length) {
    // All night roles done → resolve night
    resolveNight();
    return;
  }

  const currentRoleKey = o.nightRoleQueue[o.currentNightRoleIdx];
  const role = ROLES[currentRoleKey];
  o.selectedNightTarget = null;

  // Update action panel — NEVER reveal player names, only role titles
  document.getElementById('nightActionRole').textContent = `תפקיד: ${role.nameHe}`;
  document.getElementById('nightActionDesc').textContent = getNightRoleInstruction(currentRoleKey);

  // Render targets (only alive players, not the role holder if needed)
  renderNightTargets(currentRoleKey);

  // Add to log — anonymous
  addNightLog(`${role.nameHe}, נא לקום... 🌙`);
}

function getNightRoleInstruction(roleKey) {
  const map = {
    killer:   'בחרו שחקן לחיסול הלילה',
    sheriff:  'בחרו שחקן לחקירה או ירייה',
    thief:    'בחרו בשני כרטיסים לגניבה',
    jester:   'אין לך פעולה הלילה. המתן/י.',
    ghost:    'אין לך פעולת לילה. ממשיך/ת להצביע ביום.',
    avenger:  'אין לך פעולת לילה מיוחדת.',
    lovers:   'אין לך פעולת לילה.',
    scales:   'אין לך פעולת לילה.',
    boomerang:'אין לך פעולת לילה.',
  };
  return map[roleKey] || 'בצע/י את פעולת הלילה שלך';
}

function renderNightTargets(roleKey) {
  const o = state.offline;
  const container = document.getElementById('nightActionTargets');
  if (!container) return;

  const noTargetRoles = ['jester','ghost','lovers','scales','boomerang'];
  if (noTargetRoles.includes(roleKey)) {
    container.innerHTML = '<div style="color:rgba(255,255,255,0.4);font-size:0.78rem;padding:8px;">אין צורך בבחירה הלילה</div>';
    document.getElementById('nightConfirmBtn').textContent = 'סיים תור';
    return;
  }

  const alivePlayers = o.players.filter(p => p.alive);
  document.getElementById('nightConfirmBtn').textContent = 'אישור';
  container.innerHTML = alivePlayers.map((p, i) => {
    const globalIdx = o.players.indexOf(p);
    const initials = p.name.slice(0,2).toUpperCase();
    return `
      <div class="night-target-card" id="ntarget-${globalIdx}" onclick="selectNightTarget(${globalIdx})">
        <div class="target-avatar">${initials}</div>
        <div class="target-name">${p.name}</div>
      </div>
    `;
  }).join('');
}

function selectNightTarget(idx) {
  state.offline.selectedNightTarget = idx;
  document.querySelectorAll('.night-target-card').forEach(el => el.classList.remove('selected'));
  const card = document.getElementById(`ntarget-${idx}`);
  if (card) card.classList.add('selected');
}

function confirmNightAction() {
  const o = state.offline;
  const currentRoleKey = o.nightRoleQueue[o.currentNightRoleIdx];
  const noTargetRoles = ['jester','ghost','lovers','scales','boomerang','avenger'];

  if (!noTargetRoles.includes(currentRoleKey) && o.selectedNightTarget === null) {
    showToast('בחר/י שחקן');
    return;
  }

  o.nightActions[currentRoleKey] = o.selectedNightTarget;
  addNightLog(`${ROLES[currentRoleKey].nameHe} סיים/ה את תורו/ה. 🌛`);
  o.currentNightRoleIdx++;
  o.selectedNightTarget = null;

  setTimeout(() => processNextNightRole(), 600);
}

function renderNightPlayers() {
  const o = state.offline;
  const strip = document.getElementById('nightPlayersStrip');
  if (!strip) return;
  strip.innerHTML = o.players.map((p, i) => {
    const initials = p.name.slice(0,2).toUpperCase();
    return `
      <div class="night-player-chip">
        <div class="night-player-avatar ${!p.alive ? 'dead' : ''}">${initials}</div>
        <div class="night-player-name">${p.name}</div>
      </div>
    `;
  }).join('');
}

function addNightLog(text) {
  const entries = document.getElementById('nightLogEntries');
  if (!entries) return;
  const entry = document.createElement('div');
  entry.className = 'night-log-entry';
  entry.textContent = text;
  entries.appendChild(entry);
  entries.scrollTop = entries.scrollHeight;
}

function renderNightLog(entries) {
  const el = document.getElementById('nightLogEntries');
  if (el) el.innerHTML = '';
}

// ════════════════════════════════════════
// NIGHT RESOLUTION
// ════════════════════════════════════════
function resolveNight() {
  const o = state.offline;
  const victims = [];

  // Killer eliminates target
  const killerTarget = o.nightActions['killer'];
  if (killerTarget !== null && killerTarget !== undefined) {
    const target = o.players[killerTarget];
    if (target && target.alive) {
      // Sheriff shoots check
      const sheriffTarget = o.nightActions['sheriff'];
      if (sheriffTarget === killerTarget) {
        // Sheriff correctly shot the killer — killer also dies
        const killerPlayer = o.players.find(p => p.role === 'killer' && p.alive);
        if (killerPlayer) { killerPlayer.alive = false; victims.push({ name: killerPlayer.name, role: 'killer', byRole: 'sheriff' }); }
      } else {
        target.alive = false;
        victims.push({ name: target.name, role: target.role, byRole: 'killer' });
      }
    }
  }

  // Sheriff misfires (shot non-killer)
  const sheriffTarget = o.nightActions['sheriff'];
  if (sheriffTarget !== null && sheriffTarget !== undefined) {
    const target = o.players[sheriffTarget];
    if (target && target.alive && target.role !== 'killer') {
      // Sheriff shot innocent → sheriff dies of shame
      const sheriff = o.players.find(p => p.role === 'sheriff' && p.alive);
      if (sheriff) { sheriff.alive = false; victims.push({ name: sheriff.name, role: 'sheriff', byRole: 'misfire' }); }
    }
  }

  // Lovers check — if one died, kill the other
  const loverPlayers = o.players.filter(p => p.role === 'lovers');
  if (loverPlayers.length >= 2) {
    const anyDead = loverPlayers.some(p => !p.alive);
    if (anyDead) {
      loverPlayers.forEach(p => {
        if (p.alive) {
          p.alive = false;
          victims.push({ name: p.name, role: 'lovers', byRole: 'lovers' });
        }
      });
    }
  }

  o.lastVictims = victims;

  // Check win condition
  if (checkWinCondition()) return;

  // Start day phase
  setTimeout(() => startDayPhase(), 1200);
}

// ════════════════════════════════════════
// DAY PHASE
// ════════════════════════════════════════
function startDayPhase() {
  const o = state.offline;
  o.gamePhase = 'day';
  o.selectedVoteTarget = null;

  document.getElementById('dayRoundLabel').textContent = `סיבוב ${o.round}`;
  document.getElementById('dayVoteSection').style.display = 'none';
  document.getElementById('dayStartVoteBtn').style.display = '';

  renderDayVictims();
  renderDayPlayers();
  renderDayChat();

  goToScreen('screen-day');
}

function renderDayVictims() {
  const o = state.offline;
  const el = document.getElementById('dayVictimsList');
  if (!el) return;

  if (o.lastVictims.length === 0) {
    el.innerHTML = '<div style="color:hsl(140,50%,40%);font-size:0.8rem;">אף אחד לא נרצח הלילה! 🌅</div>';
    return;
  }

  el.innerHTML = o.lastVictims.map(v => {
    const role = ROLES[v.role];
    const reason = v.byRole === 'killer' ? 'נרצח/ה' : v.byRole === 'misfire' ? 'נפל/ה מהנשק שלו/ה' : 'מת/ה מרוב צער';
    return `
      <div class="day-victim-item">
        <div class="day-victim-icon">💀</div>
        <div>
          <div class="day-victim-name">${v.name}</div>
          <div class="day-victim-role">${reason} · ${role.emoji} ${role.nameHe}</div>
        </div>
      </div>
    `;
  }).join('');
}

function renderDayPlayers() {
  const o = state.offline;
  const grid = document.getElementById('dayPlayersGrid');
  if (!grid) return;
  grid.innerHTML = o.players.map((p, i) => {
    const initials = p.name.slice(0,2).toUpperCase();
    return `
      <div class="day-player-chip ${!p.alive ? 'dead' : ''}">
        <div class="day-player-avatar">${initials}</div>
        <div class="day-player-name">${p.name}</div>
      </div>
    `;
  }).join('');
}

function renderDayChat() {
  const container = document.getElementById('dayChatMessages');
  if (!container) return;
  const alive = state.offline.players.filter(p => p.alive);
  const msgs = generateBotDiscussion(alive);
  container.innerHTML = msgs.map(m => `
    <div class="chat-msg">
      <div class="chat-msg-avatar">${m.initials}</div>
      <div class="chat-msg-bubble">
        <div class="chat-msg-name">${m.name}</div>
        <div class="chat-msg-text">${m.text}</div>
      </div>
    </div>
  `).join('');
}

function generateBotDiscussion(players) {
  const msgs = [];
  const suspects = [...players];
  shuffleArray(suspects);
  players.slice(0, Math.min(5, players.length)).forEach(p => {
    const target = suspects.find(s => s !== p) || suspects[0];
    let text = BOT_MESSAGES[Math.floor(Math.random() * BOT_MESSAGES.length)];
    if (target) text = text.replace('{player}', target.name);
    msgs.push({ name: p.name, initials: p.name.slice(0,2).toUpperCase(), text });
  });
  return msgs;
}

function openVoting() {
  const o = state.offline;
  o.selectedVoteTarget = null;
  const voteSection = document.getElementById('dayVoteSection');
  voteSection.style.display = '';
  document.getElementById('dayStartVoteBtn').style.display = 'none';
  document.getElementById('dayVoteConfirmBtn').disabled = true;

  const targets = document.getElementById('dayVoteTargets');
  const alive = o.players.filter(p => p.alive);
  targets.innerHTML = alive.map((p, i) => {
    const globalIdx = o.players.indexOf(p);
    const initials = p.name.slice(0,2).toUpperCase();
    return `
      <div class="day-vote-target" id="vote-target-${globalIdx}" onclick="selectVoteTarget(${globalIdx})">
        <div class="vote-target-avatar">${initials}</div>
        <div class="vote-target-name">${p.name}</div>
        <div class="vote-count-badge">✓</div>
      </div>
    `;
  }).join('');
}

function selectVoteTarget(idx) {
  state.offline.selectedVoteTarget = idx;
  document.querySelectorAll('.day-vote-target').forEach(el => el.classList.remove('selected'));
  const el = document.getElementById(`vote-target-${idx}`);
  if (el) el.classList.add('selected');
  document.getElementById('dayVoteConfirmBtn').disabled = false;
}

function castVote() {
  const o = state.offline;
  const targetIdx = o.selectedVoteTarget;
  if (targetIdx === null) { showToast('בחר/י שחקן'); return; }

  const target = o.players[targetIdx];
  if (!target || !target.alive) { showToast('שחקן לא חי'); return; }

  // Boomerang special: if boomerang is target, return votes
  if (target.role === 'boomerang' && !target._boomerangUsed) {
    target._boomerangUsed = true;
    // Kick a random voter instead
    const alive = o.players.filter(p => p.alive && p !== target);
    if (alive.length > 0) {
      const randomVoter = alive[Math.floor(Math.random() * alive.length)];
      eliminateDayPlayer(o.players.indexOf(randomVoter), `הבומרנג החזיר את הקולות! ${randomVoter.name} הודח/ה!`);
    }
    return;
  }

  eliminateDayPlayer(targetIdx);
}

function eliminateDayPlayer(idx, message) {
  const o = state.offline;
  const player = o.players[idx];
  if (!player || !player.alive) return;
  player.alive = false;

  const role = ROLES[player.role];
  const msg = message || `${player.name} הודח/ה! תפקיד: ${role.emoji} ${role.nameHe}`;
  showToast(msg, 3000);

  // Jester win check
  if (player.role === 'jester') {
    setTimeout(() => endGame('jester', idx), 1200);
    return;
  }

  // Avenger: picks a player to take down
  if (player.role === 'avenger') {
    const alive = o.players.filter(p => p.alive);
    if (alive.length > 0) {
      const victim = alive[Math.floor(Math.random() * alive.length)];
      victim.alive = false;
      setTimeout(() => showToast(`הנוקמת לוקחת את ${victim.name} איתה! 💥`, 2500), 1500);
    }
  }

  // Lovers check
  const loverPlayers = o.players.filter(p => p.role === 'lovers');
  if (loverPlayers.length >= 2 && !player.role !== 'lovers') {
    // not lovers, no impact
  } else if (player.role === 'lovers') {
    const otherLover = loverPlayers.find(p => p !== player && p.alive);
    if (otherLover) {
      otherLover.alive = false;
      setTimeout(() => showToast(`${otherLover.name} מת/ה מרוב צער... 💔`, 2500), 2000);
    }
  }

  if (checkWinCondition()) return;

  o.round++;
  o.lastVictims = [];
  setTimeout(() => startNightPhase(), 2000);
}

// ════════════════════════════════════════
// WIN CONDITION
// ════════════════════════════════════════
function checkWinCondition() {
  const o = state.offline;
  const alive = o.players.filter(p => p.alive);
  const killers = alive.filter(p => p.role === 'killer');
  const innocents = alive.filter(p => p.role !== 'killer');

  if (killers.length === 0) {
    setTimeout(() => endGame('citizens'), 800);
    return true;
  }
  if (killers.length >= innocents.length) {
    setTimeout(() => endGame('killers'), 800);
    return true;
  }
  return false;
}

function endGame(winner, specialIdx) {
  const o = state.offline;
  o.gamePhase = 'over';

  const bg = document.getElementById('resultsBg');
  const banner = document.getElementById('resultsBanner');
  const specialMsg = document.getElementById('resultsSpecialMsg');

  if (winner === 'citizens') {
    bg.className = 'results-bg';
    banner.className = 'results-banner';
    banner.textContent = 'האזרחים ניצחו! 🏙️';
  } else if (winner === 'killers') {
    bg.className = 'results-bg killers-win';
    banner.className = 'results-banner killers';
    banner.textContent = 'הרוצחים ניצחו! 🔪';
  } else if (winner === 'jester') {
    bg.className = 'results-bg';
    banner.className = 'results-banner';
    banner.textContent = 'הליצן ניצח! 🃏';
    specialMsg.style.display = '';
    specialMsg.textContent = `כל הכבוד לגיל תחזל הלילה שנצחה לבד! 🏆`;
  }

  renderResultsPlayers();
  renderResultsXPTable(winner, specialIdx);
  goToScreen('screen-results');
}

function renderResultsPlayers() {
  const o = state.offline;
  const grid = document.getElementById('resultsPlayersGrid');
  if (!grid) return;
  grid.innerHTML = o.players.map(p => {
    const role = ROLES[p.role];
    const initials = p.name.slice(0,2).toUpperCase();
    return `
      <div class="result-player-chip">
        <div class="result-player-avatar-wrap">
          <div class="result-player-avatar ${!p.alive ? 'dead' : 'winner'}">${initials}</div>
          <div class="result-role-badge">${role.emoji}</div>
        </div>
        <div class="result-player-name">${p.name}</div>
      </div>
    `;
  }).join('');
}

function renderResultsXPTable(winner, jesterIdx) {
  const o = state.offline;
  const table = document.getElementById('resultsXpTable');
  if (!table) return;

  const header = `
    <div class="xp-table-header">
      <span>שחקן</span>
      <span>תפקיד</span>
      <span>נקודות</span>
    </div>
  `;

  const rows = o.players.map((p, i) => {
    const role = ROLES[p.role];
    let points = 0;
    if (winner === 'citizens' && p.role !== 'killer' && p.alive) points = role.xp;
    else if (winner === 'killers' && p.role === 'killer' && p.alive) points = role.xp;
    else if (winner === 'jester' && jesterIdx === i) points = 50;
    const initials = p.name.slice(0,2).toUpperCase();
    return `
      <div class="xp-row">
        <div class="xp-row-avatar">${initials}</div>
        <div class="xp-row-name">${p.name}</div>
        <div class="xp-row-role">${role.emoji}</div>
        <div class="xp-row-points ${points === 0 ? 'zero' : ''}">${points > 0 ? '+' + points : '×'}</div>
      </div>
    `;
  }).join('');

  table.innerHTML = header + rows;
}

function playAgain() {
  state.offline.players = [];
  state.offline.round = 1;
  state.offline.currentSetupIdx = 0;
  goToScreen('screen-offline-setup');
  renderOfflineSetup();
}

// ════════════════════════════════════════
// ONLINE GAME SIMULATION
// ════════════════════════════════════════
function initOnlineGame(isHost = false) {
  const o = state.online;
  o.phase = 'day';
  o.players = buildOnlinePlayers(isHost);
  o.chatMessages = [];

  renderOnlineChatPlayers();
  seedOnlineChatMessages();
  updateChatTheme();

  document.getElementById('chatRoomName').textContent = isHost ? 'החדר שלי' : 'חדר ציבורי';
}

function buildOnlinePlayers(isHost) {
  const names = shuffleArray([...BOT_NAMES]).slice(0, 5);
  const players = names.map((name, i) => ({
    name,
    avatar: name.slice(0,1),
    online: true,
    role: i === 0 ? 'killer' : i === 1 ? 'sheriff' : 'villager',
  }));
  if (isHost) {
    players.unshift({ name: 'שקד-מוטי', avatar: 'מ', online: true, role: 'villager', isSelf: true });
  }
  return players;
}

function renderOnlineChatPlayers() {
  const strip = document.getElementById('onlineChatPlayers');
  if (!strip) return;
  const players = state.online.players;
  strip.innerHTML = players.map(p => `
    <div class="online-player-chip">
      <div class="online-player-avatar">
        ${p.avatar}
        ${p.online ? '<div class="is-online-dot"></div>' : ''}
      </div>
      <div class="online-player-name">${p.name}</div>
    </div>
  `).join('');
}

function seedOnlineChatMessages() {
  const o = state.online;
  const messages = document.getElementById('onlineChatMessages');
  if (!messages) return;

  const players = o.players.slice(0, 4);
  const sampleMsgs = [
    { player: players[0], text: 'אני לא חושב שהשחקן הזה במקום הנכון.', location: 'ישראל' },
    { player: players[1], text: 'אתם ראיתם את המבט של ' + (players[2]?.name || 'גיל') + '?!', location: null },
    { player: players[2], text: 'Doraemon bro 😅', location: null },
    { player: players[0], text: 'אני סתם ליצן!', location: 'ישראל' },
  ];

  messages.innerHTML = sampleMsgs.map((m, i) => {
    const isSelf = m.player?.isSelf;
    return `
      <div class="online-chat-msg ${isSelf ? 'self' : ''}">
        <div class="online-chat-msg-avatar">${m.player?.avatar || '?'}</div>
        <div class="online-chat-msg-body">
          <div class="online-chat-msg-name">${m.player?.name || ''}</div>
          <div class="online-chat-bubble">
            <div class="online-chat-bubble-text">${m.text}</div>
            ${m.location ? `<div class="online-chat-bubble-location">📍 ${m.location}</div>` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');

  messages.scrollTop = messages.scrollHeight;
}

function sendChatMessage() {
  const input = document.getElementById('onlineChatInput');
  const text = input.value.trim();
  if (!text) return;

  const messages = document.getElementById('onlineChatMessages');
  const msgEl = document.createElement('div');
  msgEl.className = 'online-chat-msg self';
  msgEl.innerHTML = `
    <div class="online-chat-msg-avatar">מ</div>
    <div class="online-chat-msg-body">
      <div class="online-chat-msg-name">שקד-מוטי</div>
      <div class="online-chat-bubble">
        <div class="online-chat-bubble-text">${escapeHtml(text)}</div>
      </div>
    </div>
  `;
  messages.appendChild(msgEl);
  messages.scrollTop = messages.scrollHeight;
  input.value = '';

  // Simulate bot reply after short delay
  setTimeout(() => {
    const bots = state.online.players.filter(p => !p.isSelf);
    if (bots.length === 0) return;
    const bot = bots[Math.floor(Math.random() * bots.length)];
    let botText = BOT_MESSAGES[Math.floor(Math.random() * BOT_MESSAGES.length)];
    botText = botText.replace('{player}', bots[0]?.name || 'מישהו');
    const botEl = document.createElement('div');
    botEl.className = 'online-chat-msg';
    botEl.innerHTML = `
      <div class="online-chat-msg-avatar">${bot.avatar}</div>
      <div class="online-chat-msg-body">
        <div class="online-chat-msg-name">${bot.name}</div>
        <div class="online-chat-bubble">
          <div class="online-chat-bubble-text">${botText}</div>
        </div>
      </div>
    `;
    messages.appendChild(botEl);
    messages.scrollTop = messages.scrollHeight;
  }, 1000 + Math.random() * 1500);
}

function updateChatTheme() {
  const bg = document.getElementById('onlineChatBg');
  const status = document.getElementById('chatStatus');
  if (!bg || !status) return;
  if (state.online.phase === 'night') {
    bg.className = 'online-chat-bg night-theme';
    status.textContent = 'לילה 🌙';
    status.style.background = 'rgba(100,80,200,0.15)';
    status.style.color = 'var(--color-night-accent)';
    status.style.borderColor = 'rgba(140,100,255,0.3)';
  } else {
    bg.className = 'online-chat-bg';
    status.textContent = 'יום ☀️';
    status.style.background = '';
    status.style.color = '';
    status.style.borderColor = '';
  }
}

// ════════════════════════════════════════
// STARS GENERATOR
// ════════════════════════════════════════
function generateStars() {
  const container = document.getElementById('nightStars');
  if (!container) return;
  container.innerHTML = '';
  for (let i = 0; i < 60; i++) {
    const star = document.createElement('div');
    star.className = 'night-star';
    const size = Math.random() * 2.5 + 0.5;
    star.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      --dur: ${2 + Math.random() * 3}s;
      --delay: ${Math.random() * 4}s;
      --min-op: ${0.1 + Math.random() * 0.3};
    `;
    container.appendChild(star);
  }
}

// ════════════════════════════════════════
// REFERENCE PANEL TOGGLE
// ════════════════════════════════════════
function toggleReference() {
  const panel = document.getElementById('refPanel');
  panel.classList.toggle('open');
}

// ════════════════════════════════════════
// TOAST
// ════════════════════════════════════════
let toastTimeout;
function showToast(message, duration = 2200) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), duration);
}

// ════════════════════════════════════════
// UTILITIES
// ════════════════════════════════════════
function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function escapeHtml(text) {
  const d = document.createElement('div');
  d.appendChild(document.createTextNode(text));
  return d.innerHTML;
}

function editProfile() {
  showToast('עריכת פרופיל תהיה זמינה בקרוב ✏️');
}

// ════════════════════════════════════════
// STATUS BAR CLOCK
// ════════════════════════════════════════
function updateClock() {
  const el = document.getElementById('statusTime');
  if (!el) return;
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  el.textContent = `${h}:${m}`;
}

// (Screen-specific rendering is handled inside goToScreen above)

// ════════════════════════════════════════
// INIT
// ════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  updateClock();
  setInterval(updateClock, 30000);
  updateFriendBadge();

  // Make home screen active
  const homeScreen = document.getElementById('screen-home');
  if (homeScreen) homeScreen.classList.add('active');
});
