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

  const controllers: Array<{ destroy?: () => void }> = [];
  const cleanup = () => {
    while (controllers.length > 0) controllers.pop()?.destroy?.();
  };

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
    cleanup();
    const file = cs?.getActiveFile?.();
    const content = cs?.getEditor?.()?.getValue?.() ?? cs?.getActiveContent?.() ?? '';
    const isSys = isSystemCrontabPath(file?.path || file?.name);
    const jobs = parseCrontabEntries(content, isSys);

    const expr = buildExpr();
    const humanPreview = humanizeCronExpression(expr);
    const nextRunsPreview = getNextCronRuns(expr, 5);

    container.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'cs-cron-panel flex flex-col h-full w-full text-xs select-none';

    root.innerHTML = `
      <div class="p-3 border-b border-base-border bg-base space-y-2 shrink-0">
        <div class="flex flex-wrap items-center gap-1.5">
          <div id="cr-target-host" class="flex-1 min-w-0"></div>
          <button id="cr-load-user" class="px-2.5 py-1 rounded bg-base-surface hover:bg-base-surface-hover border border-base-border cursor-pointer">crontab -l</button>
          <button id="cr-load-etc" class="px-2.5 py-1 rounded bg-base-surface hover:bg-base-surface-hover border border-base-border cursor-pointer">/etc/crontab</button>
          <button id="cr-lint-btn" class="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 cursor-pointer">✓ Проверить</button>
        </div>
      </div>

      <div id="cr-body-scroll-host" class="flex-1 min-h-0"></div>
    `;

    container.appendChild(root);

    controllers.push(
      cs.ui.renderDropdown(root.querySelector('#cr-target-host') as HTMLElement, {
        size: 'sm',
        value: String(Math.max(0, targets.indexOf(selectedTarget!))),
        options: targets.map((t, i) => ({
          value: String(i),
          label: t.label,
          badge: t.mode.toUpperCase(),
          badgeColor: t.mode === 'local' ? 'blue' : t.mode === 'ssh' ? 'purple' : 'green'
        })),
        onChange: (val: string) => {
          selectedTarget = targets[Number(val)] || targets[0];
        }
      })
    );

    const bodyScroll = cs.ui.renderScrollArea(root.querySelector('#cr-body-scroll-host') as HTMLElement, {
      orientation: 'vertical',
      className: 'h-full p-3.5'
    });
    controllers.push(bodyScroll);

    const body = bodyScroll.contentEl;
    body.className = 'space-y-4';
    body.innerHTML = `
      <!-- Простой человекочитаемый конструктор интервалов -->
      <div class="cs-cron-card p-3.5 rounded-xl space-y-3">
        <div class="font-bold text-[var(--text-primary)]">🛠️ Простой конструктор расписания (без цифр)</div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label class="block text-[11px] text-[var(--text-muted)] mb-1">Как часто запускать?</label>
            <div id="cr-mode-host"></div>
          </div>

          ${builderMode === 'every_n_min' ? `
            <div>
              <label class="block text-[11px] text-[var(--text-muted)] mb-1">Интервал</label>
              <div id="cr-every-min-host"></div>
            </div>
          ` : builderMode === 'macro' ? `
            <div>
              <label class="block text-[11px] text-[var(--text-muted)] mb-1">Событие</label>
              <div id="cr-macro-host"></div>
            </div>
          ` : `
            <div class="grid grid-cols-2 gap-1.5">
              ${builderMode !== 'hourly' ? `
                <div>
                  <label class="block text-[11px] text-[var(--text-muted)] mb-1">Час</label>
                  <div id="cr-hour-host"></div>
                </div>
              ` : ''}
              <div>
                <label class="block text-[11px] text-[var(--text-muted)] mb-1">Минута</label>
                <div id="cr-min-host"></div>
              </div>
            </div>
          `}
        </div>

        ${builderMode === 'weekly' ? `
          <div>
            <label class="block text-[11px] text-[var(--text-muted)] mb-1">Дни недели</label>
            <div id="cr-dow-host"></div>
          </div>
        ` : builderMode === 'monthly' ? `
          <div>
            <label class="block text-[11px] text-[var(--text-muted)] mb-1">Число месяца</label>
            <div id="cr-dom-host"></div>
          </div>
        ` : ''}

        <div>
          <label class="block text-[11px] text-[var(--text-muted)] mb-1">Команда (полный путь к бинарнику)</label>
          <input id="cr-cmd" type="text" value="${escapeHtml(commandInput)}" class="w-full px-2.5 py-1.5 rounded-lg bg-base border border-base-border font-mono text-[11px] text-[var(--text-primary)] outline-none" />
        </div>

        <div class="p-2.5 rounded-lg bg-black/30 border border-base-border space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span class="font-semibold text-emerald-300">💬 ${escapeHtml(humanPreview)}</span>
            <code class="font-mono text-accent shrink-0">${escapeHtml(expr)}</code>
          </div>
          <div class="text-[10px] text-[var(--text-muted)]">
            Ближайшие запуски: ${escapeHtml(nextRunsPreview.slice(0, 3).join(' • '))}
          </div>
        </div>

        <div class="flex justify-end">
          <button id="cr-insert-btn" class="px-3.5 py-1.5 rounded-lg bg-accent text-slate-950 font-bold cursor-pointer">+ Добавить задачу в редактор</button>
        </div>
      </div>

      <!-- Список разобранных задач текущего crontab -->
      <div class="space-y-2">
        <div class="font-bold text-[var(--text-primary)]">📋 Задачи в открытом файле (${jobs.length})</div>
        ${jobs.length === 0 ? `<div class="p-3 rounded-xl border border-base-border bg-base text-[var(--text-muted)] text-center">Задач пока нет или откройте файл crontab</div>` : jobs.map((j, idx) => `
          <div class="cs-cron-card p-3 rounded-xl space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <span class="font-semibold text-emerald-300">💬 ${escapeHtml(j.human)}</span>
              <button data-run-idx="${idx}" class="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold shrink-0 cursor-pointer">▶ Тест</button>
            </div>
            <div class="font-mono text-[11px] text-[var(--text-primary)] break-all"><span class="text-accent">${escapeHtml(j.schedule)}</span> ${j.user ? `<span class="text-amber-300">${escapeHtml(j.user)}</span> ` : ''}${escapeHtml(j.command)}</div>
            ${j.nextRuns.length > 0 ? `<div class="text-[10px] text-[var(--text-muted)]">Следующие 5 запусков: ${escapeHtml(j.nextRuns.join(' | '))}</div>` : ''}
          </div>
        `).join('')}
      </div>

      ${testOutput ? `
        <div>
          <div class="text-[11px] font-semibold text-[var(--text-muted)] mb-1">Результат тестового запуска</div>
          <div id="cr-test-log-host"></div>
        </div>
      ` : ''}
    `;

    const mountSelect = (selector: string, opts: { value: string; options: Array<{ value: string; label: string }>; searchable?: boolean; onChange: (v: string) => void }) => {
      const host = body.querySelector(selector) as HTMLElement | null;
      if (!host) return;
      controllers.push(
        cs.ui.renderDropdown(host, {
          size: 'sm',
          searchable: opts.searchable,
          value: opts.value,
          options: opts.options,
          onChange: opts.onChange
        })
      );
    };

    mountSelect('#cr-mode-host', {
      value: builderMode,
      options: [
        { value: 'every_n_min', label: 'Каждые N минут' },
        { value: 'hourly', label: 'Каждый час' },
        { value: 'daily', label: 'Каждый день' },
        { value: 'weekly', label: 'По дням недели' },
        { value: 'monthly', label: 'Раз в месяц' },
        { value: 'macro', label: 'Специальное событие (@reboot и др.)' }
      ],
      onChange: (val) => {
        builderMode = val as BuilderMode;
        paint();
      }
    });

    mountSelect('#cr-every-min-host', {
      value: String(everyMin),
      options: [1, 2, 5, 10, 15, 20, 30].map(n => ({ value: String(n), label: `Каждые ${n} мин` })),
      onChange: (val) => { everyMin = Number(val); paint(); }
    });

    mountSelect('#cr-macro-host', {
      value: macroVal,
      options: Object.entries(CRON_MACROS).map(([k, v]) => ({ value: k, label: `${k} — ${v.label}` })),
      onChange: (val) => { macroVal = val; paint(); }
    });

    mountSelect('#cr-hour-host', {
      value: String(hourVal),
      searchable: true,
      options: Array.from({ length: 24 }, (_, h) => ({ value: String(h), label: `${String(h).padStart(2, '0')}:xx` })),
      onChange: (val) => { hourVal = Number(val); paint(); }
    });

    mountSelect('#cr-min-host', {
      value: String(minuteVal),
      options: [0, 5, 10, 15, 20, 30, 45].map(m => ({ value: String(m), label: `:${String(m).padStart(2, '0')}` })),
      onChange: (val) => { minuteVal = Number(val); paint(); }
    });

    mountSelect('#cr-dow-host', {
      value: weekdayVal,
      options: [
        { value: '1-5', label: 'По будням (Понедельник — Пятница)' },
        { value: '0,6', label: 'По выходным (Суббота и Воскресенье)' },
        { value: '1', label: 'Каждый Понедельник' },
        { value: '5', label: 'Каждую Пятницу' },
        { value: '0', label: 'Каждое Воскресенье' }
      ],
      onChange: (val) => { weekdayVal = val; paint(); }
    });

    mountSelect('#cr-dom-host', {
      value: String(domVal),
      options: [1, 5, 10, 15, 20, 25, 28].map(d => ({ value: String(d), label: `${d}-го числа` })),
      onChange: (val) => { domVal = Number(val); paint(); }
    });

    const testLogHost = body.querySelector('#cr-test-log-host') as HTMLElement | null;
    if (testLogHost && testOutput) {
      const logScroll = cs.ui.renderScrollArea(testLogHost, {
        orientation: 'both',
        maxHeight: '160px',
        className: 'rounded-xl bg-black/50 border border-base-border'
      });
      controllers.push(logScroll);
      logScroll.contentEl.innerHTML = `<pre class="p-2.5 font-mono text-[11px] whitespace-pre-wrap">${escapeHtml(testOutput)}</pre>`;
    }

    root.querySelector('#cr-load-user')?.addEventListener('click', () => loadRemoteCrontab('user'));
    root.querySelector('#cr-load-etc')?.addEventListener('click', () => loadRemoteCrontab('etc'));
    root.querySelector('#cr-lint-btn')?.addEventListener('click', () => runCrontabLint(true));
    body.querySelector('#cr-cmd')?.addEventListener('input', (e: Event) => { commandInput = (e.target as HTMLInputElement).value; });

    body.querySelector('#cr-insert-btn')?.addEventListener('click', () => {
      const cmd = (body.querySelector('#cr-cmd') as HTMLInputElement)?.value.trim() || commandInput;
      const lineToAdd = isSys && expr !== '@reboot' ? `${expr} root ${cmd}` : `${expr} ${cmd}`;
      const editor = cs.getEditor?.();
      const current = editor?.getValue?.() ?? cs.getActiveContent?.() ?? '';
      const next = (current ? current.trimEnd() + '\n' : '') + `# ${humanPreview}\n${lineToAdd}\n`;
      if (editor?.setValue) editor.setValue(next);
      else cs.setActiveContent?.(next);
      cs.showNotification?.('Задача добавлена в crontab', 'success');
      paint();
    });

    (body as HTMLElement).querySelectorAll('[data-run-idx]').forEach((btn: Element) => {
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
