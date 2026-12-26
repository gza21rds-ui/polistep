// PoliStart ストレージ同期（localStorage 一時保存 ⇔ Supabase 永続化）＆ .ics カレンダー出力
import { supabase } from './supabase';
import {
  START_TASKS,
  computeTaskDueDate,
  computeVotingDateFromNotice,
  getElectionType,
} from '../data/startMasterData';

export const START_PRESET_KEY = 'polistep_start_preset';

export const DEFAULT_START_PROFILE = {
  election_type: 'city_assembly',
  municipality_name: '',
  notice_date: '2027-04-18',
  voting_date: '2027-04-25',
  poster_boards_count: 120,
  car_contract_type: 'hire',
  estimated_valid_votes: 40000,
  seat_count: 24,
};

export function loadLocalStartDraft() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(START_PRESET_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveLocalStartDraft(profile, taskStates) {
  if (typeof window === 'undefined') return;
  try {
    const payload = {
      profile,
      taskStates,
      savedAt: Date.now(),
    };
    window.localStorage.setItem(START_PRESET_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
}

export function clearLocalStartDraft() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(START_PRESET_KEY);
  } catch {
    // ignore
  }
}

export async function fetchUserStartData(userId) {
  const [profileRes, tasksRes, userRes] = await Promise.all([
    supabase.from('start_profiles').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('start_task_states').select('*').eq('user_id', userId),
    supabase.from('users').select('id, display_name, election_date, team_id, role').eq('id', userId).maybeSingle(),
  ]);

  if (profileRes.error) throw profileRes.error;
  if (tasksRes.error) throw tasksRes.error;

  const taskMap = {};
  (tasksRes.data || []).forEach((row) => {
    taskMap[row.task_key] = {
      status: row.status || 'todo',
      custom_due_date: row.custom_due_date || '',
      memo: row.memo || '',
      completed_at: row.completed_at || null,
    };
  });

  return {
    profile: profileRes.data || null,
    taskStates: taskMap,
    userRow: userRes.data || null,
  };
}

export async function upsertStartProfile(userId, profile, { syncUsersElectionDate = false } = {}) {
  const spec = getElectionType(profile.election_type);
  const noticeDate = profile.notice_date || null;
  const votingDate = profile.voting_date || (noticeDate ? computeVotingDateFromNotice(noticeDate, spec.id) : null);

  const payload = {
    user_id: userId,
    election_type: spec.id,
    municipality_name: (profile.municipality_name || '').trim() || null,
    notice_date: noticeDate,
    voting_date: votingDate,
    poster_boards_count: Math.max(0, Math.min(20000, Number(profile.poster_boards_count) || 0)),
    car_contract_type: ['hire', 'individual', 'none'].includes(profile.car_contract_type)
      ? profile.car_contract_type
      : 'hire',
    estimated_valid_votes: profile.estimated_valid_votes ? Math.max(1, Number(profile.estimated_valid_votes)) : null,
    seat_count: profile.seat_count ? Math.max(1, Number(profile.seat_count)) : null,
  };

  const { data, error } = await supabase
    .from('start_profiles')
    .upsert(payload, { onConflict: 'user_id' })
    .select()
    .single();

  if (error) throw error;

  if (syncUsersElectionDate && noticeDate) {
    await supabase
      .from('users')
      .update({ election_date: noticeDate })
      .eq('id', userId);
  }

  return data;
}

export async function upsertStartTaskState(userId, taskKey, patch) {
  const status = patch.status || 'todo';
  const payload = {
    user_id: userId,
    task_key: taskKey,
    status,
    custom_due_date: patch.custom_due_date || null,
    memo: patch.memo !== undefined ? patch.memo : null,
    completed_at: status === 'done' ? (patch.completed_at || new Date().toISOString()) : null,
  };

  const { data, error } = await supabase
    .from('start_task_states')
    .upsert(payload, { onConflict: 'user_id,task_key' })
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * 未ログイン時に localStorage へ一時保存していた PoliStart データを
 * 登録・ログイン直後に Supabase へ自動同期する。
 * users.election_date が未設定なら告示予定日も自動反映する。
 */
export async function syncLocalStartDraftToSupabase(userId) {
  const draft = loadLocalStartDraft();
  if (!draft || !draft.profile) return { synced: false };

  const { data: userRow } = await supabase
    .from('users')
    .select('election_date')
    .eq('id', userId)
    .maybeSingle();

  const shouldAutoSetElectionDate = !userRow?.election_date && Boolean(draft.profile.notice_date);

  await upsertStartProfile(userId, draft.profile, {
    syncUsersElectionDate: shouldAutoSetElectionDate,
  });

  const taskEntries = Object.entries(draft.taskStates || {}).filter(([, val]) => {
    if (!val) return false;
    return val.status !== 'todo' || Boolean(val.custom_due_date) || Boolean(val.memo);
  });

  if (taskEntries.length > 0) {
    const rows = taskEntries.map(([taskKey, val]) => ({
      user_id: userId,
      task_key: taskKey,
      status: val.status || 'todo',
      custom_due_date: val.custom_due_date || null,
      memo: val.memo || null,
      completed_at: val.status === 'done' ? (val.completed_at || new Date().toISOString()) : null,
    }));
    const { error } = await supabase
      .from('start_task_states')
      .upsert(rows, { onConflict: 'user_id,task_key' });
    if (error) throw error;
  }

  clearLocalStartDraft();
  return {
    synced: true,
    syncedTaskCount: taskEntries.length,
    syncedElectionDate: shouldAutoSetElectionDate,
  };
}

// iCalendar (.ics) 生成ユーティリティ（登録不要でGoogleカレンダー/Appleカレンダーに一括取込可能）
function escapeIcsText(str) {
  return String(str || '')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function toIcsDate(ymd) {
  return String(ymd || '').replace(/-/g, '');
}

function nextDayIcsDate(ymd) {
  const [y, m, d] = String(ymd).split('-').map(Number);
  const dt = new Date(y, m - 1, d + 1);
  return `${dt.getFullYear()}${String(dt.getMonth() + 1).padStart(2, '0')}${String(dt.getDate()).padStart(2, '0')}`;
}

/**
 * スマホ・PCどちらでも1タップでGoogleカレンダー予定作成画面を開けるURLを生成する。
 */
export function buildGoogleCalendarUrl({ title, startYmd, details = '' }) {
  if (!startYmd || !/^\d{4}-\d{2}-\d{2}$/.test(startYmd)) return '';
  const start = toIcsDate(startYmd);
  const end = nextDayIcsDate(startYmd);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title || '選挙準備予定',
    dates: `${start}/${end}`,
  });
  if (details) params.set('details', details);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildStartIcsContent(profile, taskStates = {}) {
  const spec = getElectionType(profile.election_type);
  const noticeDate = profile.notice_date;
  const votingDate = profile.voting_date || computeVotingDateFromNotice(noticeDate, spec.id);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const muniPrefix = profile.municipality_name ? `【${profile.municipality_name}】` : '';

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PoliStep//PoliStart Election Schedule//JA',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(`${muniPrefix}${spec.shortLabel} 出馬手続きスケジュール（PoliStart）`)}`,
    'X-WR-TIMEZONE:Asia/Tokyo',
  ];

  if (votingDate) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:polistart-voting-${votingDate}@polistep.jp`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${toIcsDate(votingDate)}`,
      `DTEND;VALUE=DATE:${nextDayIcsDate(votingDate)}`,
      `SUMMARY:${escapeIcsText(`${muniPrefix}【投票日】${spec.label}`)}`,
      `DESCRIPTION:${escapeIcsText('PoliStartで生成された投票日予定です。投票日当日の新たな選挙運動・SNS更新は公職選挙法で禁止されています。')}`,
      'END:VEVENT'
    );
  }

  START_TASKS.forEach((task) => {
    const state = taskStates[task.key] || {};
    if (state.status === 'not_applicable') return;
    const dueYmd = state.custom_due_date || computeTaskDueDate(task, noticeDate, votingDate, spec.id);
    if (!dueYmd) return;

    const statusTag = state.status === 'done' ? '[済] ' : '';
    const isApprox = !task.isFixedLegalDate && !state.custom_due_date;
    const approxTag = isApprox ? '【目安】' : '';
    const descParts = [
      isApprox ? '※この日程は一般的な目安です。実際の日程は自治体・選挙管理委員会によって異なるため必ず最新案内をご確認ください。' : '',
      task.description,
      `目安期限: ${task.deadlineLabel}`,
      state.memo ? `メモ: ${state.memo}` : '',
      '詳細・進捗管理: https://polistep.jp/start',
    ].filter(Boolean);

    lines.push(
      'BEGIN:VEVENT',
      `UID:polistart-${task.key}-${dueYmd}@polistep.jp`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${toIcsDate(dueYmd)}`,
      `DTEND;VALUE=DATE:${nextDayIcsDate(dueYmd)}`,
      `SUMMARY:${escapeIcsText(`${statusTag}${approxTag}${muniPrefix}[PoliStart] ${task.title}`)}`,
      `DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`,
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadStartIcs(profile, taskStates = {}) {
  const ics = buildStartIcsContent(profile, taskStates);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `polistart_schedule_${profile.notice_date || 'plan'}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
