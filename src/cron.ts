import { CronJobEntry, CronWarning } from './types';

export const CRON_MACROS: Record<string, { expr: string; label: string }> = {
  '@reboot': { expr: '', label: 'При каждой загрузке системы (после рестарта)' },
  '@yearly': { expr: '0 0 1 1 *', label: 'Раз в год (1 января в 00:00)' },
  '@annually': { expr: '0 0 1 1 *', label: 'Раз в год (1 января в 00:00)' },
  '@monthly': { expr: '0 0 1 * *', label: 'Раз в месяц (1-го числа в 00:00)' },
  '@weekly': { expr: '0 0 * * 0', label: 'Раз в неделю (в воскресенье в 00:00)' },
  '@daily': { expr: '0 0 * * *', label: 'Каждый день в 00:00' },
  '@midnight': { expr: '0 0 * * *', label: 'Каждый день в полночь (00:00)' },
  '@hourly': { expr: '0 * * * *', label: 'Каждый час в :00 минут' }
};

const WEEKDAYS_RU = ['воскресенье', 'понедельник', 'вторник', 'среду', 'четверг', 'пятницу', 'субботу', 'воскресенье'];
const WEEKDAYS_GEN = ['воскресенья', 'понедельника', 'вторника', 'среды', 'четверга', 'пятницы', 'субботы', 'воскресенья'];
const MONTHS_RU = ['', 'января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

export function isCronFile(pathOrName?: string): boolean {
  if (!pathOrName) return false;
  const lower = pathOrName.toLowerCase();
  return lower.endsWith('crontab') || /(^|[\\/])cron\.[^\\/]+$/.test(lower) || /\/etc\/cron/.test(lower) || lower.startsWith('cron://');
}

export function isSystemCrontabPath(pathOrName?: string): boolean {
  if (!pathOrName) return false;
  return /\/etc\/crontab$|\/etc\/cron\.d\//i.test(pathOrName);
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function expandCronField(field: string, min: number, max: number): number[] | null {
  const result = new Set<number>();
  for (const part of field.split(',')) {
    const stepSplit = part.split('/');
    if (stepSplit.length > 2) return null;
    const step = stepSplit.length === 2 ? Number(stepSplit[1]) : 1;
    if (!Number.isInteger(step) || step <= 0) return null;

    const rangeStr = stepSplit[0];
    let start = min;
    let end = max;
    if (rangeStr !== '*') {
      if (rangeStr.includes('-')) {
        const [a, b] = rangeStr.split('-').map(Number);
        if (!Number.isInteger(a) || !Number.isInteger(b) || a < min || b > max || a > b) return null;
        start = a;
        end = b;
      } else {
        const val = Number(rangeStr);
        if (!Number.isInteger(val) || val < min || val > max) return null;
        start = val;
        end = stepSplit.length === 2 ? max : val;
      }
    }
    for (let v = start; v <= end; v += step) {
      result.add(v === 7 && max === 7 ? 0 : v);
    }
  }
  return Array.from(result).sort((a, b) => a - b);
}

export function humanizeCronExpression(schedule: string): string {
  const s = schedule.trim();
  const macro = CRON_MACROS[s.toLowerCase()];
  if (macro) return macro.label;

  const parts = s.split(/\s+/);
  if (parts.length !== 5) return 'Некорректное расписание (ожидается 5 полей)';
  const [min, hour, dom, mon, dow] = parts;

  if (s === '* * * * *') return 'Каждую минуту';

  const pieces: string[] = [];

  // Time part
  if (min.startsWith('*/') && hour === '*') {
    pieces.push(`Каждые ${min.slice(2)} мин`);
  } else if (min.startsWith('*/') && /^\d+-\d+$/.test(hour)) {
    const [h1, h2] = hour.split('-').map(Number);
    pieces.push(`Каждые ${min.slice(2)} мин с ${pad2(h1)}:00 до ${pad2(h2)}:59`);
  } else if (/^\d+$/.test(min) && hour.startsWith('*/')) {
    pieces.push(`Каждые ${hour.slice(2)} ч в :${pad2(Number(min))} мин`);
  } else if (/^\d+$/.test(min) && hour === '*') {
    pieces.push(`Каждый час в :${pad2(Number(min))} мин`);
  } else if (/^\d+$/.test(min) && /^\d+$/.test(hour)) {
    pieces.push(`В ${pad2(Number(hour))}:${pad2(Number(min))}`);
  } else {
    pieces.push(`Минуты [${min}], часы [${hour}]`);
  }

  // Day / Month / Weekday part
  if (dom !== '*' && mon === '*') {
    pieces.push(`${dom}-го числа каждого месяца`);
  } else if (dom !== '*' && /^\d+$/.test(mon)) {
    pieces.push(`${dom} ${MONTHS_RU[Number(mon)] || mon}`);
  } else if (mon !== '*') {
    pieces.push(`месяц: ${mon}`);
  }

  if (dow === '1-5') {
    pieces.push('с понедельника по пятницу (будни)');
  } else if (dow === '0,6' || dow === '6,0' || dow === '6-7') {
    pieces.push('по выходным (Сб–Вс)');
  } else if (/^\d+$/.test(dow)) {
    pieces.push(`в ${WEEKDAYS_RU[Number(dow)] || dow}`);
  } else if (/^\d+-\d+$/.test(dow)) {
    const [d1, d2] = dow.split('-').map(Number);
    pieces.push(`с ${WEEKDAYS_GEN[d1] || d1} по ${WEEKDAYS_RU[d2] || d2}`);
  } else if (dow !== '*') {
    pieces.push(`дни недели: ${dow}`);
  } else if (dom === '*' && mon === '*') {
    if (!pieces[0].includes('Кажды') && !pieces[0].includes('час')) {
      pieces.push('каждый день');
    }
  }

  return pieces.join(', ');
}

export function getNextCronRuns(schedule: string, count = 5, fromDate = new Date()): string[] {
  const s = schedule.trim().toLowerCase();
  if (s === '@reboot') return ['При следующей перезагрузке / запуске системы'];
  const effective = CRON_MACROS[s]?.expr || s;
  const parts = effective.split(/\s+/);
  if (parts.length !== 5) return [];

  const mins = expandCronField(parts[0], 0, 59);
  const hours = expandCronField(parts[1], 0, 23);
  const doms = expandCronField(parts[2], 1, 31);
  const mons = expandCronField(parts[3], 1, 12);
  const dows = expandCronField(parts[4], 0, 7);
  if (!mins || !hours || !doms || !mons || !dows) return [];

  const minSet = new Set(mins);
  const hourSet = new Set(hours);
  const domSet = new Set(doms);
  const monSet = new Set(mons);
  const dowSet = new Set(dows);

  const runs: string[] = [];
  const cursor = new Date(fromDate.getTime());
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);

  const maxIter = 60 * 24 * 60; // Scan up to 60 days ahead in minutes (fast <5ms)
  for (let step = 0; step < maxIter && runs.length < count; step++) {
    const m = cursor.getMinutes();
    const h = cursor.getHours();
    const d = cursor.getDate();
    const mo = cursor.getMonth() + 1;
    const w = cursor.getDay();

    const domWildcard = parts[2] === '*';
    const dowWildcard = parts[4] === '*';
    const dayMatches = domWildcard && dowWildcard
      ? true
      : domWildcard
        ? dowSet.has(w)
        : dowWildcard
          ? domSet.has(d)
          : (domSet.has(d) || dowSet.has(w));

    if (monSet.has(mo) && dayMatches && hourSet.has(h) && minSet.has(m)) {
      runs.push(`${pad2(d)}.${pad2(mo)}.${cursor.getFullYear()} ${pad2(h)}:${pad2(m)}`);
    }
    cursor.setMinutes(cursor.getMinutes() + 1);
  }
  return runs;
}

export function parseCrontabEntries(content: string, systemFormat = false): CronJobEntry[] {
  const entries: CronJobEntry[] = [];
  const lines = content.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed.startsWith('#') || /^[A-Za-z_][A-Za-z0-9_]*\s*=/.test(trimmed)) continue;

    if (trimmed.startsWith('@')) {
      const m = trimmed.match(/^(@[a-zA-Z]+)\s+(.*)$/);
      if (m) {
        const macroName = m[1];
        let user: string | undefined;
        let cmd = m[2].trim();
        if (systemFormat && macroName.toLowerCase() !== '@reboot') {
          const split = cmd.match(/^([a-zA-Z0-9_-]+)\s+(.*)$/);
          if (split) { user = split[1]; cmd = split[2]; }
        }
        entries.push({
          line: i + 1,
          raw: trimmed,
          schedule: macroName,
          user,
          command: cmd,
          human: humanizeCronExpression(macroName),
          nextRuns: getNextCronRuns(macroName),
          isMacro: true
        });
      }
      continue;
    }

    const tokens = trimmed.split(/\s+/);
    const minFields = systemFormat ? 7 : 6;
    if (tokens.length >= minFields) {
      const schedule = tokens.slice(0, 5).join(' ');
      const user = systemFormat ? tokens[5] : undefined;
      const command = tokens.slice(systemFormat ? 6 : 5).join(' ');
      entries.push({
        line: i + 1,
        raw: trimmed,
        schedule,
        user,
        command,
        human: humanizeCronExpression(schedule),
        nextRuns: getNextCronRuns(schedule),
        isMacro: false
      });
    }
  }
  return entries;
}

export function lintCrontab(content: string, systemFormat = false): CronWarning[] {
  const warnings: CronWarning[] = [];
  if (content.length > 0 && !content.endsWith('\n')) {
    const linesCount = content.split('\n').length;
    warnings.push({
      line: linesCount,
      column: 1,
      message: 'В конце файла crontab отсутствует завершающий перенос строки (\\n) — cron может игнорировать последнюю задачу'
    });
  }

  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    const lineNum = i + 1;
    if (!trimmed || trimmed.startsWith('#') || /^[A-Za-z_][A-Za-z0-9_]*\s*=/.test(trimmed)) continue;

    if (trimmed.startsWith('@')) {
      const m = trimmed.match(/^(@[a-zA-Z]+)\s+(.*)$/);
      if (!m || !CRON_MACROS[m[1].toLowerCase()]) {
        warnings.push({ line: lineNum, column: 1, message: `Неизвестный макрос Cron: ${m ? m[1] : trimmed}` });
      }
      continue;
    }

    const tokens = trimmed.split(/\s+/);
    const needed = systemFormat ? 7 : 6;
    if (tokens.length < needed) {
      warnings.push({
        line: lineNum,
        column: 1,
        message: systemFormat
          ? 'В системном /etc/crontab ожидается: 5 полей времени, пользователь и команда'
          : 'Ожидается 5 полей времени (* * * * *) и команда'
      });
      continue;
    }

    const checks: Array<[string, number, number, string]> = [
      [tokens[0], 0, 59, 'минуты (0-59)'],
      [tokens[1], 0, 23, 'часы (0-23)'],
      [tokens[2], 1, 31, 'день месяца (1-31)'],
      [tokens[3], 1, 12, 'месяц (1-12)'],
      [tokens[4], 0, 7, 'день недели (0-7)']
    ];
    for (const [val, mn, mx, label] of checks) {
      if (!expandCronField(val, mn, mx)) {
        warnings.push({ line: lineNum, column: 1, message: `Некорректное значение поля ${label}: "${val}"` });
      }
    }

    // Warn on non-absolute executable path (excluding shell builtins/env assignments)
    const cmdTokens = tokens.slice(systemFormat ? 6 : 5);
    let exe = cmdTokens[0] || '';
    if (/^[A-Za-z_]+=/.test(exe) && cmdTokens[1]) exe = cmdTokens[1];
    if (exe && !exe.startsWith('/') && !['cd', 'echo', 'sleep', 'test', '['].includes(exe)) {
      warnings.push({
        line: lineNum,
        column: 1,
        message: `Рекомендуется указывать абсолютный путь вместо "${exe}" (например /usr/bin/${exe}), так как PATH в cron ограничен`
      });
    }
  }

  return warnings;
}

export function parseCrontabOutline(content: string, filename = ''): any[] {
  return parseCrontabEntries(content, isSystemCrontabPath(filename)).map((e, idx) => ({
    id: `cron_${idx}`,
    label: `⏰ ${e.human} → ${e.command.slice(0, 32)}`,
    type: 'function',
    line: e.line
  }));
}
