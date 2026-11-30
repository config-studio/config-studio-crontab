import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getNextCronRuns,
  humanizeCronExpression,
  isCronFile,
  isSystemCrontabPath,
  lintCrontab,
  parseCrontabEntries
} from '../src/cron';

test('Crontab: detects cron files and system /etc/crontab paths', () => {
  assert.equal(isCronFile('crontab'), true);
  assert.equal(isCronFile('/etc/cron.d/backup'), true);
  assert.equal(isSystemCrontabPath('/etc/crontab'), true);
  assert.equal(isSystemCrontabPath('user-crontab'), false);
});

test('Crontab: humanizes 5-field expressions and macros into Russian', () => {
  assert.equal(humanizeCronExpression('*/15 0-4 * * 1-5'), 'Каждые 15 мин с 00:00 до 04:59, с понедельника по пятницу (будни)');
  assert.equal(humanizeCronExpression('@reboot'), 'При каждой загрузке системы (после рестарта)');
  assert.equal(humanizeCronExpression('30 3 * * *'), 'В 03:30, каждый день');
});

test('Crontab: calculates next 5 execution timestamps', () => {
  const base = new Date(2026, 10, 29, 10, 0, 0);
  const runs = getNextCronRuns('*/15 * * * *', 5, base);
  assert.equal(runs.length, 5);
  assert.equal(runs[0], '29.11.2026 10:15');
  assert.equal(runs[4], '29.11.2026 11:15');
});

test('Crontab: parses user & system entries including @macros', () => {
  const raw = `PATH=/usr/local/bin:/usr/bin\n@reboot /usr/bin/backup.sh\n0 4 * * 1-5 root /usr/bin/cleanup\n`;
  const sysEntries = parseCrontabEntries(raw, true);
  assert.equal(sysEntries.length, 2);
  assert.equal(sysEntries[0].isMacro, true);
  assert.equal(sysEntries[1].user, 'root');
  assert.equal(sysEntries[1].command, '/usr/bin/cleanup');
});

test('Crontab: linter warns on missing trailing newline and relative binary paths', () => {
  const bad = `0 2 * * * curl https://example.com`;
  const warnings = lintCrontab(bad, false);
  assert.ok(warnings.some(w => w.message.includes('перенос строки')));
  assert.ok(warnings.some(w => w.message.includes('абсолютный путь')));
});
