import {
  CRON_MACROS,
  getNextCronRuns,
  humanizeCronExpression,
  isCronFile,
  isSystemCrontabPath,
  lintCrontab,
  parseCrontabEntries
} from '../cron';
import { executeOnTarget, listExecTargets } from '../exec';
import { CronWarning, ExecTarget } from '../types';

const PLUGIN_ID = 'crontab';
let panelOpen = false;
let selectedTarget: ExecTarget | null = null;
let testOutput = '';

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function encodeUtf8Base64(text: string): string {
  if (typeof btoa !== 'function' || typeof TextEncoder === 'undefined') return '';
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

export async function runCrontabLint(showToast = false): Promise<CronWarning[]> {
  const cs = (typeof window !== 'undefined' ? (window as any).ConfigStudio : undefined) || (globalThis as any).ConfigStudio;
  const editor = cs?.getEditor?.();
  const monaco = cs?.getMonaco?.();
  const model = editor?.getModel?.();
  const file = cs?.getActiveFile?.();
  const filename = file?.path || file?.name || '';
  if (!editor || !monaco || !model || !isCronFile(filename)) return [];

  const warnings = lintCrontab(model.getValue(), isSystemCrontabPath(filename));
  monaco.editor.setModelMarkers(
    model,
    'crontab-linter',
    warnings.map(w => ({
      startLineNumber: w.line,
      startColumn: w.column,
      endLineNumber: w.line,
      endColumn: 200,
      message: w.message,
      severity: monaco.MarkerSeverity ? monaco.MarkerSeverity.Warning : 4
    }))
  );

  if (showToast) {
    cs.showNotification?.(
      warnings.length > 0 ? `Crontab Linter: найдено предупреждений (${warnings.length})` : 'Crontab синтаксис в порядке',
      warnings.length > 0 ? 'warning' : 'success'
    );
  }
  return warnings;
}

export async function loadRemoteCrontab(kind: 'user' | 'etc'): Promise<void> {
  const cs = (typeof window !== 'undefined' ? (window as any).ConfigStudio : undefined) || (globalThis as any).ConfigStudio;
  const targets = await listExecTargets(PLUGIN_ID);
  const target = selectedTarget || targets[0];

  const cmd = kind === 'user' ? 'crontab -l 2>/dev/null || echo "# Пользовательский crontab пуст"' : 'cat /etc/crontab 2>/dev/null || echo "# /etc/crontab недоступен"';
  const res = await executeOnTarget(PLUGIN_ID, target, cmd);
  const content = res.stdout.endsWith('\n') ? res.stdout : res.stdout + '\n';
  const virtualPath = kind === 'user' ? `cron://${target.hostId || 'local'}/user-crontab` : `cron://${target.hostId || 'local'}/etc/crontab`;

  await cs.openCustomTab?.({
    path: virtualPath,
    name: kind === 'user' ? `crontab (${target.hostId || 'local'})` : `/etc/crontab (${target.hostId || 'local'})`,
    content,
    language: 'shell',
    badge: kind === 'user' ? 'CRON' : 'SYS',
    onSave: async (newContent: string) => {
      const normalized = newContent.endsWith('\n') ? newContent : newContent + '\n';
      const b64 = encodeUtf8Base64(normalized);
      const saveCmd = kind === 'user'
        ? `printf '%s' '${b64}' | base64 -d | crontab -`
        : `printf '%s' '${b64}' | base64 -d | tee /etc/crontab >/dev/null`;
      const saveRes = await executeOnTarget(PLUGIN_ID, target, saveCmd);
      if (saveRes.exitCode === 0) {
        cs.showNotification?.(`Crontab успешно применён на ${target.label}`, 'success');
      } else {
        cs.showNotification?.(`Ошибка сохранения crontab: ${saveRes.stderr || saveRes.error}`, 'error');
      }
    }
  });
}

export async function toggleCrontabSplitPanel(): Promise<void> {
  const cs = (typeof window !== 'undefined' ? (window as any).ConfigStudio : undefined) || (globalThis as any).ConfigStudio;
  panelOpen = !panelOpen;

  cs.toggleSplitPanel({
    id: 'crontab-visual-panel',
    pluginId: PLUGIN_ID,
    title: 'Crontab Конструктор',
    icon: 'clock',
    open: panelOpen,
    render: (container: HTMLElement) => renderCrontabPanel(container)
  });
}

async function renderCrontabPanel(container: HTMLElement): Promise<void> {
  const cs = (typeof window !== 'undefined' ? (window as any).ConfigStudio : undefined) || (globalThis as any).ConfigStudio;
  const targets = await listExecTargets(PLUGIN_ID);
  if (!selectedTarget) selectedTarget = targets[0];

  type BuilderMode = 'every_n_min' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'macro';
  let builderMode: BuilderMode = 'daily';
  let everyMin = 15;
  let minuteVal = 0;
  let hourVal = 3;
  let domVal = 1;
  let weekdayVal = '1-5';
  let macroVal = '@reboot';
  let commandInput = '/usr/bin/curl -fsS https://example.com/health';

  const buildExpr = (): string => {
    switch (builderMode) {
      case 'every_n_min': return `*/${everyMin} * * * *`;
      case 'hourly': return `${minuteVal} * * * *`;
      case 'daily': return `${minuteVal} ${hourVal} * * *`;
      case 'weekly': return `${minuteVal} ${hourVal} * * ${weekdayVal}`;
      case 'monthly': return `${minuteVal} ${hourVal} ${domVal} * *`;
      case 'macro': return macroVal;
    }
  };

  const paint = () => {
    const file = cs?.getActiveFile?.();
    const content = cs?.getEditor?.()?.getValue?.() ?? cs?.getActiveContent?.() ?? '';
    const isSys = isSystemCrontabPath(file?.path || file?.name);
    const jobs = parseCrontabEntries(content, isSys);

    const expr = buildExpr();
    const humanPreview = humanizeCronExpression(expr);
    const nextRunsPreview = getNextCronRuns(expr, 5);

    container.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'cs-cron-panel flex flex-col h-full w-full text-xs select-none overflow-y-auto';

    root.innerHTML = `
      <div class="p-3 border-b border-base-border bg-base-default space-y-2">
        <div class="flex flex-wrap items-center gap-1.5">
          <select id="cr-target" class="flex-1 min-w-[140px] px-2 py-1 rounded bg-base-surface border border-base-border text-base-primary">
            ${targets.map((t, i) => `<option value="${i}" ${t === selectedTarget ? 'selected' : ''}>${escapeHtml(t.label)}</option>`).join('')}
          </select>
          <button id="cr-load-user" class="px-2.5 py-1 rounded bg-base-surface hover:bg-base-surface-hover border border-base-border cursor-pointer">crontab -l</button>
          <button id="cr-load-etc" class="px-2.5 py-1 rounded bg-base-surface hover:bg-base-surface-hover border border-base-border cursor-pointer">/etc/crontab</button>
          <button id="cr-lint-btn" class="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 cursor-pointer">✓ Проверить</button>
        </div>
      </div>

      <div class="p-3.5 space-y-4 flex-1 overflow-y-auto">
        <!-- Простой человекочитаемый конструктор интервалов -->
        <div class="cs-cron-card p-3.5 rounded-xl space-y-3">
          <div class="font-bold text-base-primary">🛠️ Простой конструктор расписания (без цифр)</div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label class="block text-[11px] text-base-muted mb-1">Как часто запускать?</label>
              <select id="cr-mode" class="w-full px-2.5 py-1.5 rounded-lg bg-base-default border border-base-border text-base-primary">
                <option value="every_n_min" ${builderMode === 'every_n_min' ? 'selected' : ''}>Каждые N минут</option>
                <option value="hourly" ${builderMode === 'hourly' ? 'selected' : ''}>Каждый час</option>
                <option value="daily" ${builderMode === 'daily' ? 'selected' : ''}>Каждый день</option>
                <option value="weekly" ${builderMode === 'weekly' ? 'selected' : ''}>По дням недели</option>
                <option value="monthly" ${builderMode === 'monthly' ? 'selected' : ''}>Раз в месяц</option>
                <option value="macro" ${builderMode === 'macro' ? 'selected' : ''}>Специальное событие (@reboot и др.)</option>
              </select>
            </div>

            ${builderMode === 'every_n_min' ? `
              <div>
                <label class="block text-[11px] text-base-muted mb-1">Интервал</label>
                <select id="cr-every-min" class="w-full px-2.5 py-1.5 rounded-lg bg-base-default border border-base-border text-base-primary">
                  ${[1, 2, 5, 10, 15, 20, 30].map(n => `<option value="${n}" ${everyMin === n ? 'selected' : ''}>Каждые ${n} мин</option>`).join('')}
                </select>
              </div>
            ` : builderMode === 'macro' ? `
              <div>
                <label class="block text-[11px] text-base-muted mb-1">Событие</label>
                <select id="cr-macro" class="w-full px-2.5 py-1.5 rounded-lg bg-base-default border border-base-border text-base-primary">
                  ${Object.entries(CRON_MACROS).map(([k, v]) => `<option value="${k}" ${macroVal === k ? 'selected' : ''}>${k} — ${escapeHtml(v.label)}</option>`).join('')}
                </select>
              </div>
            ` : `
              <div class="grid grid-cols-2 gap-1.5">
                ${builderMode !== 'hourly' ? `
                  <div>
                    <label class="block text-[11px] text-base-muted mb-1">Час</label>
                    <select id="cr-hour" class="w-full px-2 py-1.5 rounded-lg bg-base-default border border-base-border text-base-primary">
                      ${Array.from({ length: 24 }, (_, h) => `<option value="${h}" ${hourVal === h ? 'selected' : ''}>${String(h).padStart(2, '0')}:xx</option>`).join('')}
                    </select>
                  </div>
                ` : ''}
                <div>
                  <label class="block text-[11px] text-base-muted mb-1">Минута</label>
                  <select id="cr-min" class="w-full px-2 py-1.5 rounded-lg bg-base-default border border-base-border text-base-primary">
                    ${[0, 5, 10, 15, 20, 30, 45].map(m => `<option value="${m}" ${minuteVal === m ? 'selected' : ''}>:${String(m).padStart(2, '0')}</option>`).join('')}
                  </select>
                </div>
              </div>
            `}
          </div>

          ${builderMode === 'weekly' ? `
            <div>
              <label class="block text-[11px] text-base-muted mb-1">Дни недели</label>
              <select id="cr-dow" class="w-full px-2.5 py-1.5 rounded-lg bg-base-default border border-base-border text-base-primary">
                <option value="1-5" ${weekdayVal === '1-5' ? 'selected' : ''}>По будням (Понедельник — Пятница)</option>
                <option value="0,6" ${weekdayVal === '0,6' ? 'selected' : ''}>По выходным (Суббота и Воскресенье)</option>
                <option value="1" ${weekdayVal === '1' ? 'selected' : ''}>Каждый Понедельник</option>
                <option value="5" ${weekdayVal === '5' ? 'selected' : ''}>Каждую Пятницу</option>
                <option value="0" ${weekdayVal === '0' ? 'selected' : ''}>Каждое Воскресенье</option>
              </select>
            </div>
          ` : builderMode === 'monthly' ? `
            <div>
              <label class="block text-[11px] text-base-muted mb-1">Число месяца</label>
              <select id="cr-dom" class="w-full px-2.5 py-1.5 rounded-lg bg-base-default border border-base-border text-base-primary">
                ${[1, 5, 10, 15, 20, 25, 28].map(d => `<option value="${d}" ${domVal === d ? 'selected' : ''}>${d}-го числа</option>`).join('')}
              </select>
            </div>
          ` : ''}

          <div>
            <label class="block text-[11px] text-base-muted mb-1">Команда (полный путь к бинарнику)</label>
            <input id="cr-cmd" type="text" value="${escapeHtml(commandInput)}" class="w-full px-2.5 py-1.5 rounded-lg bg-base-default border border-base-border font-mono text-[11px] text-base-primary outline-none" />
          </div>

          <div class="p-2.5 rounded-lg bg-black/30 border border-base-border space-y-1">
            <div class="flex items-center justify-between">
              <span class="font-semibold text-emerald-300">💬 ${escapeHtml(humanPreview)}</span>
              <code class="font-mono text-accent">${escapeHtml(expr)}</code>
            </div>
            <div class="text-[10px] text-base-muted">
              Ближайшие запуски: ${escapeHtml(nextRunsPreview.slice(0, 3).join(' • '))}
            </div>
          </div>

          <div class="flex justify-end">
            <button id="cr-insert-btn" class="px-3.5 py-1.5 rounded-lg bg-accent text-slate-950 font-bold cursor-pointer">+ Добавить задачу в редактор</button>
          </div>
        </div>

        <!-- Список разобранных задач текущего crontab -->
        <div class="space-y-2">
          <div class="font-bold text-base-primary">📋 Задачи в открытом файле (${jobs.length})</div>
          ${jobs.length === 0 ? `<div class="p-3 rounded-xl border border-base-border bg-base-default text-base-muted text-center">Задач пока нет или откройте файл crontab</div>` : jobs.map((j, idx) => `
            <div class="cs-cron-card p-3 rounded-xl space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <span class="font-semibold text-emerald-300">💬 ${escapeHtml(j.human)}</span>
                <button data-run-idx="${idx}" class="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold shrink-0 cursor-pointer">▶ Тест</button>
              </div>
              <div class="font-mono text-[11px] text-base-primary break-all"><span class="text-accent">${escapeHtml(j.schedule)}</span> ${j.user ? `<span class="text-amber-300">${escapeHtml(j.user)}</span> ` : ''}${escapeHtml(j.command)}</div>
              ${j.nextRuns.length > 0 ? `<div class="text-[10px] text-base-muted">Следующие 5 запусков: ${escapeHtml(j.nextRuns.join(' | '))}</div>` : ''}
            </div>
          `).join('')}
        </div>

        ${testOutput ? `
          <div>
            <div class="text-[11px] font-semibold text-base-muted mb-1">Результат тестового запуска</div>
            <pre class="p-2.5 rounded-xl bg-black/50 border border-base-border font-mono text-[11px] max-h-40 overflow-auto whitespace-pre-wrap">${escapeHtml(testOutput)}</pre>
          </div>
        ` : ''}
      </div>
    `;

    container.appendChild(root);

    root.querySelector('#cr-target')?.addEventListener('change', (e) => {
      selectedTarget = targets[Number((e.target as HTMLSelectElement).value)] || targets[0];
    });
    root.querySelector('#cr-load-user')?.addEventListener('click', () => loadRemoteCrontab('user'));
    root.querySelector('#cr-load-etc')?.addEventListener('click', () => loadRemoteCrontab('etc'));
    root.querySelector('#cr-lint-btn')?.addEventListener('click', () => runCrontabLint(true));

    root.querySelector('#cr-mode')?.addEventListener('change', (e) => {
      builderMode = (e.target as HTMLSelectElement).value as BuilderMode;
      paint();
    });
    root.querySelector('#cr-every-min')?.addEventListener('change', (e) => { everyMin = Number((e.target as HTMLSelectElement).value); paint(); });
    root.querySelector('#cr-macro')?.addEventListener('change', (e) => { macroVal = (e.target as HTMLSelectElement).value; paint(); });
    root.querySelector('#cr-hour')?.addEventListener('change', (e) => { hourVal = Number((e.target as HTMLSelectElement).value); paint(); });
    root.querySelector('#cr-min')?.addEventListener('change', (e) => { minuteVal = Number((e.target as HTMLSelectElement).value); paint(); });
    root.querySelector('#cr-dow')?.addEventListener('change', (e) => { weekdayVal = (e.target as HTMLSelectElement).value; paint(); });
    root.querySelector('#cr-dom')?.addEventListener('change', (e) => { domVal = Number((e.target as HTMLSelectElement).value); paint(); });
    root.querySelector('#cr-cmd')?.addEventListener('input', (e) => { commandInput = (e.target as HTMLInputElement).value; });

    root.querySelector('#cr-insert-btn')?.addEventListener('click', () => {
      const cmd = (root.querySelector('#cr-cmd') as HTMLInputElement)?.value.trim() || commandInput;
      const lineToAdd = isSys && expr !== '@reboot' ? `${expr} root ${cmd}` : `${expr} ${cmd}`;
      const editor = cs.getEditor?.();
      const current = editor?.getValue?.() ?? cs.getActiveContent?.() ?? '';
      const next = (current ? current.trimEnd() + '\n' : '') + `# ${humanPreview}\n${lineToAdd}\n`;
      if (editor?.setValue) editor.setValue(next);
      else cs.setActiveContent?.(next);
      cs.showNotification?.('Задача добавлена в crontab', 'success');
      paint();
    });

    root.querySelectorAll('[data-run-idx]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const job = jobs[Number(btn.getAttribute('data-run-idx'))];
        if (!job) return;
        if (!window.confirm(`Выполнить команду на «${selectedTarget?.label}»?\n\n${job.command}`)) return;
        testOutput = `$ ${job.command}\nВыполнение...`;
        paint();
        const res = await executeOnTarget(PLUGIN_ID, selectedTarget!, job.command);
        testOutput = `$ ${job.command}\nExit: ${res.exitCode} (${res.durationMs || 0} ms)\n${res.stdout}\n${res.stderr}`.trim();
        paint();
      });
    });
  };

  paint();
}
