"use strict";
var ConfigStudioCustomPlugin = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/index.ts
  var index_exports = {};
  __export(index_exports, {
    initializePlugin: () => initializePlugin
  });

  // src/cron.ts
  var CRON_MACROS = {
    "@reboot": { expr: "", label: "\u041F\u0440\u0438 \u043A\u0430\u0436\u0434\u043E\u0439 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0435 \u0441\u0438\u0441\u0442\u0435\u043C\u044B (\u043F\u043E\u0441\u043B\u0435 \u0440\u0435\u0441\u0442\u0430\u0440\u0442\u0430)" },
    "@yearly": { expr: "0 0 1 1 *", label: "\u0420\u0430\u0437 \u0432 \u0433\u043E\u0434 (1 \u044F\u043D\u0432\u0430\u0440\u044F \u0432 00:00)" },
    "@annually": { expr: "0 0 1 1 *", label: "\u0420\u0430\u0437 \u0432 \u0433\u043E\u0434 (1 \u044F\u043D\u0432\u0430\u0440\u044F \u0432 00:00)" },
    "@monthly": { expr: "0 0 1 * *", label: "\u0420\u0430\u0437 \u0432 \u043C\u0435\u0441\u044F\u0446 (1-\u0433\u043E \u0447\u0438\u0441\u043B\u0430 \u0432 00:00)" },
    "@weekly": { expr: "0 0 * * 0", label: "\u0420\u0430\u0437 \u0432 \u043D\u0435\u0434\u0435\u043B\u044E (\u0432 \u0432\u043E\u0441\u043A\u0440\u0435\u0441\u0435\u043D\u044C\u0435 \u0432 00:00)" },
    "@daily": { expr: "0 0 * * *", label: "\u041A\u0430\u0436\u0434\u044B\u0439 \u0434\u0435\u043D\u044C \u0432 00:00" },
    "@midnight": { expr: "0 0 * * *", label: "\u041A\u0430\u0436\u0434\u044B\u0439 \u0434\u0435\u043D\u044C \u0432 \u043F\u043E\u043B\u043D\u043E\u0447\u044C (00:00)" },
    "@hourly": { expr: "0 * * * *", label: "\u041A\u0430\u0436\u0434\u044B\u0439 \u0447\u0430\u0441 \u0432 :00 \u043C\u0438\u043D\u0443\u0442" }
  };
  var WEEKDAYS_RU = ["\u0432\u043E\u0441\u043A\u0440\u0435\u0441\u0435\u043D\u044C\u0435", "\u043F\u043E\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u0438\u043A", "\u0432\u0442\u043E\u0440\u043D\u0438\u043A", "\u0441\u0440\u0435\u0434\u0443", "\u0447\u0435\u0442\u0432\u0435\u0440\u0433", "\u043F\u044F\u0442\u043D\u0438\u0446\u0443", "\u0441\u0443\u0431\u0431\u043E\u0442\u0443", "\u0432\u043E\u0441\u043A\u0440\u0435\u0441\u0435\u043D\u044C\u0435"];
  var WEEKDAYS_GEN = ["\u0432\u043E\u0441\u043A\u0440\u0435\u0441\u0435\u043D\u044C\u044F", "\u043F\u043E\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u0438\u043A\u0430", "\u0432\u0442\u043E\u0440\u043D\u0438\u043A\u0430", "\u0441\u0440\u0435\u0434\u044B", "\u0447\u0435\u0442\u0432\u0435\u0440\u0433\u0430", "\u043F\u044F\u0442\u043D\u0438\u0446\u044B", "\u0441\u0443\u0431\u0431\u043E\u0442\u044B", "\u0432\u043E\u0441\u043A\u0440\u0435\u0441\u0435\u043D\u044C\u044F"];
  var MONTHS_RU = ["", "\u044F\u043D\u0432\u0430\u0440\u044F", "\u0444\u0435\u0432\u0440\u0430\u043B\u044F", "\u043C\u0430\u0440\u0442\u0430", "\u0430\u043F\u0440\u0435\u043B\u044F", "\u043C\u0430\u044F", "\u0438\u044E\u043D\u044F", "\u0438\u044E\u043B\u044F", "\u0430\u0432\u0433\u0443\u0441\u0442\u0430", "\u0441\u0435\u043D\u0442\u044F\u0431\u0440\u044F", "\u043E\u043A\u0442\u044F\u0431\u0440\u044F", "\u043D\u043E\u044F\u0431\u0440\u044F", "\u0434\u0435\u043A\u0430\u0431\u0440\u044F"];
  function isCronFile(pathOrName) {
    if (!pathOrName) return false;
    const lower = pathOrName.toLowerCase();
    return lower.endsWith("crontab") || /(^|[\\/])cron\.[^\\/]+$/.test(lower) || /\/etc\/cron/.test(lower) || lower.startsWith("cron://");
  }
  function isSystemCrontabPath(pathOrName) {
    if (!pathOrName) return false;
    return /\/etc\/crontab$|\/etc\/cron\.d\//i.test(pathOrName);
  }
  function pad2(n) {
    return String(n).padStart(2, "0");
  }
  function expandCronField(field, min, max) {
    const result = /* @__PURE__ */ new Set();
    for (const part of field.split(",")) {
      const stepSplit = part.split("/");
      if (stepSplit.length > 2) return null;
      const step = stepSplit.length === 2 ? Number(stepSplit[1]) : 1;
      if (!Number.isInteger(step) || step <= 0) return null;
      const rangeStr = stepSplit[0];
      let start = min;
      let end = max;
      if (rangeStr !== "*") {
        if (rangeStr.includes("-")) {
          const [a, b] = rangeStr.split("-").map(Number);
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
  function humanizeCronExpression(schedule) {
    const s = schedule.trim();
    const macro = CRON_MACROS[s.toLowerCase()];
    if (macro) return macro.label;
    const parts = s.split(/\s+/);
    if (parts.length !== 5) return "\u041D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u043E\u0435 \u0440\u0430\u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0435 (\u043E\u0436\u0438\u0434\u0430\u0435\u0442\u0441\u044F 5 \u043F\u043E\u043B\u0435\u0439)";
    const [min, hour, dom, mon, dow] = parts;
    if (s === "* * * * *") return "\u041A\u0430\u0436\u0434\u0443\u044E \u043C\u0438\u043D\u0443\u0442\u0443";
    const pieces = [];
    if (min.startsWith("*/") && hour === "*") {
      pieces.push(`\u041A\u0430\u0436\u0434\u044B\u0435 ${min.slice(2)} \u043C\u0438\u043D`);
    } else if (min.startsWith("*/") && /^\d+-\d+$/.test(hour)) {
      const [h1, h2] = hour.split("-").map(Number);
      pieces.push(`\u041A\u0430\u0436\u0434\u044B\u0435 ${min.slice(2)} \u043C\u0438\u043D \u0441 ${pad2(h1)}:00 \u0434\u043E ${pad2(h2)}:59`);
    } else if (/^\d+$/.test(min) && hour.startsWith("*/")) {
      pieces.push(`\u041A\u0430\u0436\u0434\u044B\u0435 ${hour.slice(2)} \u0447 \u0432 :${pad2(Number(min))} \u043C\u0438\u043D`);
    } else if (/^\d+$/.test(min) && hour === "*") {
      pieces.push(`\u041A\u0430\u0436\u0434\u044B\u0439 \u0447\u0430\u0441 \u0432 :${pad2(Number(min))} \u043C\u0438\u043D`);
    } else if (/^\d+$/.test(min) && /^\d+$/.test(hour)) {
      pieces.push(`\u0412 ${pad2(Number(hour))}:${pad2(Number(min))}`);
    } else {
      pieces.push(`\u041C\u0438\u043D\u0443\u0442\u044B [${min}], \u0447\u0430\u0441\u044B [${hour}]`);
    }
    if (dom !== "*" && mon === "*") {
      pieces.push(`${dom}-\u0433\u043E \u0447\u0438\u0441\u043B\u0430 \u043A\u0430\u0436\u0434\u043E\u0433\u043E \u043C\u0435\u0441\u044F\u0446\u0430`);
    } else if (dom !== "*" && /^\d+$/.test(mon)) {
      pieces.push(`${dom} ${MONTHS_RU[Number(mon)] || mon}`);
    } else if (mon !== "*") {
      pieces.push(`\u043C\u0435\u0441\u044F\u0446: ${mon}`);
    }
    if (dow === "1-5") {
      pieces.push("\u0441 \u043F\u043E\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u0438\u043A\u0430 \u043F\u043E \u043F\u044F\u0442\u043D\u0438\u0446\u0443 (\u0431\u0443\u0434\u043D\u0438)");
    } else if (dow === "0,6" || dow === "6,0" || dow === "6-7") {
      pieces.push("\u043F\u043E \u0432\u044B\u0445\u043E\u0434\u043D\u044B\u043C (\u0421\u0431\u2013\u0412\u0441)");
    } else if (/^\d+$/.test(dow)) {
      pieces.push(`\u0432 ${WEEKDAYS_RU[Number(dow)] || dow}`);
    } else if (/^\d+-\d+$/.test(dow)) {
      const [d1, d2] = dow.split("-").map(Number);
      pieces.push(`\u0441 ${WEEKDAYS_GEN[d1] || d1} \u043F\u043E ${WEEKDAYS_RU[d2] || d2}`);
    } else if (dow !== "*") {
      pieces.push(`\u0434\u043D\u0438 \u043D\u0435\u0434\u0435\u043B\u0438: ${dow}`);
    } else if (dom === "*" && mon === "*") {
      if (!pieces[0].includes("\u041A\u0430\u0436\u0434\u044B") && !pieces[0].includes("\u0447\u0430\u0441")) {
        pieces.push("\u043A\u0430\u0436\u0434\u044B\u0439 \u0434\u0435\u043D\u044C");
      }
    }
    return pieces.join(", ");
  }
  function getNextCronRuns(schedule, count = 5, fromDate = /* @__PURE__ */ new Date()) {
    const s = schedule.trim().toLowerCase();
    if (s === "@reboot") return ["\u041F\u0440\u0438 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0439 \u043F\u0435\u0440\u0435\u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0435 / \u0437\u0430\u043F\u0443\u0441\u043A\u0435 \u0441\u0438\u0441\u0442\u0435\u043C\u044B"];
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
    const runs = [];
    const cursor = new Date(fromDate.getTime());
    cursor.setSeconds(0, 0);
    cursor.setMinutes(cursor.getMinutes() + 1);
    const maxIter = 60 * 24 * 60;
    for (let step = 0; step < maxIter && runs.length < count; step++) {
      const m = cursor.getMinutes();
      const h = cursor.getHours();
      const d = cursor.getDate();
      const mo = cursor.getMonth() + 1;
      const w = cursor.getDay();
      const domWildcard = parts[2] === "*";
      const dowWildcard = parts[4] === "*";
      const dayMatches = domWildcard && dowWildcard ? true : domWildcard ? dowSet.has(w) : dowWildcard ? domSet.has(d) : domSet.has(d) || dowSet.has(w);
      if (monSet.has(mo) && dayMatches && hourSet.has(h) && minSet.has(m)) {
        runs.push(`${pad2(d)}.${pad2(mo)}.${cursor.getFullYear()} ${pad2(h)}:${pad2(m)}`);
      }
      cursor.setMinutes(cursor.getMinutes() + 1);
    }
    return runs;
  }
  function parseCrontabEntries(content, systemFormat = false) {
    const entries = [];
    const lines = content.split("\n");
    for (let i = 0; i < lines.length; i++) {
      const trimmed = lines[i].trim();
      if (!trimmed || trimmed.startsWith("#") || /^[A-Za-z_][A-Za-z0-9_]*\s*=/.test(trimmed)) continue;
      if (trimmed.startsWith("@")) {
        const m = trimmed.match(/^(@[a-zA-Z]+)\s+(.*)$/);
        if (m) {
          const macroName = m[1];
          let user;
          let cmd = m[2].trim();
          if (systemFormat && macroName.toLowerCase() !== "@reboot") {
            const split = cmd.match(/^([a-zA-Z0-9_-]+)\s+(.*)$/);
            if (split) {
              user = split[1];
              cmd = split[2];
            }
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
        const schedule = tokens.slice(0, 5).join(" ");
        const user = systemFormat ? tokens[5] : void 0;
        const command = tokens.slice(systemFormat ? 6 : 5).join(" ");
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
  function lintCrontab(content, systemFormat = false) {
    const warnings = [];
    if (content.length > 0 && !content.endsWith("\n")) {
      const linesCount = content.split("\n").length;
      warnings.push({
        line: linesCount,
        column: 1,
        message: "\u0412 \u043A\u043E\u043D\u0446\u0435 \u0444\u0430\u0439\u043B\u0430 crontab \u043E\u0442\u0441\u0443\u0442\u0441\u0442\u0432\u0443\u0435\u0442 \u0437\u0430\u0432\u0435\u0440\u0448\u0430\u044E\u0449\u0438\u0439 \u043F\u0435\u0440\u0435\u043D\u043E\u0441 \u0441\u0442\u0440\u043E\u043A\u0438 (\\n) \u2014 cron \u043C\u043E\u0436\u0435\u0442 \u0438\u0433\u043D\u043E\u0440\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u044E\u044E \u0437\u0430\u0434\u0430\u0447\u0443"
      });
    }
    const lines = content.split("\n");
    for (let i = 0; i < lines.length; i++) {
      const trimmed = lines[i].trim();
      const lineNum = i + 1;
      if (!trimmed || trimmed.startsWith("#") || /^[A-Za-z_][A-Za-z0-9_]*\s*=/.test(trimmed)) continue;
      if (trimmed.startsWith("@")) {
        const m = trimmed.match(/^(@[a-zA-Z]+)\s+(.*)$/);
        if (!m || !CRON_MACROS[m[1].toLowerCase()]) {
          warnings.push({ line: lineNum, column: 1, message: `\u041D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B\u0439 \u043C\u0430\u043A\u0440\u043E\u0441 Cron: ${m ? m[1] : trimmed}` });
        }
        continue;
      }
      const tokens = trimmed.split(/\s+/);
      const needed = systemFormat ? 7 : 6;
      if (tokens.length < needed) {
        warnings.push({
          line: lineNum,
          column: 1,
          message: systemFormat ? "\u0412 \u0441\u0438\u0441\u0442\u0435\u043C\u043D\u043E\u043C /etc/crontab \u043E\u0436\u0438\u0434\u0430\u0435\u0442\u0441\u044F: 5 \u043F\u043E\u043B\u0435\u0439 \u0432\u0440\u0435\u043C\u0435\u043D\u0438, \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u0438 \u043A\u043E\u043C\u0430\u043D\u0434\u0430" : "\u041E\u0436\u0438\u0434\u0430\u0435\u0442\u0441\u044F 5 \u043F\u043E\u043B\u0435\u0439 \u0432\u0440\u0435\u043C\u0435\u043D\u0438 (* * * * *) \u0438 \u043A\u043E\u043C\u0430\u043D\u0434\u0430"
        });
        continue;
      }
      const checks = [
        [tokens[0], 0, 59, "\u043C\u0438\u043D\u0443\u0442\u044B (0-59)"],
        [tokens[1], 0, 23, "\u0447\u0430\u0441\u044B (0-23)"],
        [tokens[2], 1, 31, "\u0434\u0435\u043D\u044C \u043C\u0435\u0441\u044F\u0446\u0430 (1-31)"],
        [tokens[3], 1, 12, "\u043C\u0435\u0441\u044F\u0446 (1-12)"],
        [tokens[4], 0, 7, "\u0434\u0435\u043D\u044C \u043D\u0435\u0434\u0435\u043B\u0438 (0-7)"]
      ];
      for (const [val, mn, mx, label] of checks) {
        if (!expandCronField(val, mn, mx)) {
          warnings.push({ line: lineNum, column: 1, message: `\u041D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u043E\u0435 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0435 \u043F\u043E\u043B\u044F ${label}: "${val}"` });
        }
      }
      const cmdTokens = tokens.slice(systemFormat ? 6 : 5);
      let exe = cmdTokens[0] || "";
      if (/^[A-Za-z_]+=/.test(exe) && cmdTokens[1]) exe = cmdTokens[1];
      if (exe && !exe.startsWith("/") && !["cd", "echo", "sleep", "test", "["].includes(exe)) {
        warnings.push({
          line: lineNum,
          column: 1,
          message: `\u0420\u0435\u043A\u043E\u043C\u0435\u043D\u0434\u0443\u0435\u0442\u0441\u044F \u0443\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0430\u0431\u0441\u043E\u043B\u044E\u0442\u043D\u044B\u0439 \u043F\u0443\u0442\u044C \u0432\u043C\u0435\u0441\u0442\u043E "${exe}" (\u043D\u0430\u043F\u0440\u0438\u043C\u0435\u0440 /usr/bin/${exe}), \u0442\u0430\u043A \u043A\u0430\u043A PATH \u0432 cron \u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0435\u043D`
        });
      }
    }
    return warnings;
  }
  function parseCrontabOutline(content, filename = "") {
    return parseCrontabEntries(content, isSystemCrontabPath(filename)).map((e, idx) => ({
      id: `cron_${idx}`,
      label: `\u23F0 ${e.human} \u2192 ${e.command.slice(0, 32)}`,
      type: "function",
      line: e.line
    }));
  }

  // src/exec.ts
  async function listExecTargets(pluginId) {
    const targets = [{ mode: "local", label: "\u041B\u043E\u043A\u0430\u043B\u044C\u043D\u0430\u044F \u043C\u0430\u0448\u0438\u043D\u0430 (Local)" }];
    const cs = (typeof window !== "undefined" ? window.ConfigStudio : void 0) || globalThis.ConfigStudio;
    if (!cs) return targets;
    try {
      const fleet = cs.services?.getOptional ? await cs.services.getOptional("fleet-manager", pluginId) : null;
      if (fleet && typeof fleet.getServers === "function") {
        for (const srv of fleet.getServers() || []) {
          if (srv.id === "localhost") continue;
          if (srv.connection?.agent?.enabled && srv.connection.agent.url) {
            targets.push({ mode: "agent", hostId: srv.id, agentUrl: srv.connection.agent.url, label: `\u26A1 Agent: ${srv.name || srv.id}` });
          } else if (srv.connection?.ssh?.enabled) {
            targets.push({ mode: "ssh", hostId: srv.id, label: `\u{1F511} SSH: ${srv.name || srv.id}` });
          }
        }
      }
    } catch (_) {
    }
    try {
      for (const h of cs.ssh?.list ? cs.ssh.list() : []) {
        if (!targets.some((t) => t.hostId === h.id)) {
          targets.push({ mode: "ssh", hostId: h.id, label: `\u{1F511} SSH: ${h.name || h.host}` });
        }
      }
    } catch (_) {
    }
    return targets;
  }
  async function executeOnTarget(pluginId, target, shellCmd) {
    const cs = (typeof window !== "undefined" ? window.ConfigStudio : void 0) || globalThis.ConfigStudio;
    if (!cs) return { exitCode: 1, stdout: "", stderr: "ConfigStudio API \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D" };
    const t0 = Date.now();
    if (target.mode === "local") {
      const res2 = await cs.exec({ pluginId, command: "sh", args: ["-c", shellCmd] });
      return { exitCode: res2.exitCode ?? 0, stdout: res2.stdout || "", stderr: res2.stderr || "", durationMs: Date.now() - t0, error: res2.error };
    }
    if (target.mode === "agent" && target.agentUrl) {
      const res2 = await fetch("/api/remote-proxy/api/plugins/exec", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-ConfigStudio-Web": "1", "X-Remote-Target": target.agentUrl },
        body: JSON.stringify({ pluginId, command: "sh", args: ["-c", shellCmd], confirmed: true })
      });
      const data2 = await res2.json();
      return { exitCode: data2.exitCode ?? (res2.ok ? 0 : 1), stdout: data2.stdout || "", stderr: data2.stderr || data2.error || "", durationMs: Date.now() - t0, error: data2.error };
    }
    const res = await fetch("/api/ssh/exec", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-ConfigStudio-Web": "1" },
      body: JSON.stringify({ hostId: target.hostId, cmd: shellCmd, timeoutSec: 30 })
    });
    const data = await res.json();
    return { exitCode: data.exitCode ?? (res.ok ? 0 : 1), stdout: data.stdout || "", stderr: data.stderr || data.error || "", durationMs: Date.now() - t0, error: data.error };
  }

  // src/ui/crontabPanel.ts
  var PLUGIN_ID = "crontab";
  var panelOpen = false;
  var selectedTarget = null;
  var testOutput = "";
  function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function encodeUtf8Base64(text) {
    if (typeof btoa !== "function" || typeof TextEncoder === "undefined") return "";
    const bytes = new TextEncoder().encode(text);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  async function runCrontabLint(showToast = false) {
    const cs = (typeof window !== "undefined" ? window.ConfigStudio : void 0) || globalThis.ConfigStudio;
    const editor = cs?.getEditor?.();
    const monaco = cs?.getMonaco?.();
    const model = editor?.getModel?.();
    const file = cs?.getActiveFile?.();
    const filename = file?.path || file?.name || "";
    if (!editor || !monaco || !model || !isCronFile(filename)) return [];
    const warnings = lintCrontab(model.getValue(), isSystemCrontabPath(filename));
    monaco.editor.setModelMarkers(
      model,
      "crontab-linter",
      warnings.map((w) => ({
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
        warnings.length > 0 ? `Crontab Linter: \u043D\u0430\u0439\u0434\u0435\u043D\u043E \u043F\u0440\u0435\u0434\u0443\u043F\u0440\u0435\u0436\u0434\u0435\u043D\u0438\u0439 (${warnings.length})` : "Crontab \u0441\u0438\u043D\u0442\u0430\u043A\u0441\u0438\u0441 \u0432 \u043F\u043E\u0440\u044F\u0434\u043A\u0435",
        warnings.length > 0 ? "warning" : "success"
      );
    }
    return warnings;
  }
  async function loadRemoteCrontab(kind) {
    const cs = (typeof window !== "undefined" ? window.ConfigStudio : void 0) || globalThis.ConfigStudio;
    const targets = await listExecTargets(PLUGIN_ID);
    const target = selectedTarget || targets[0];
    const cmd = kind === "user" ? 'crontab -l 2>/dev/null || echo "# \u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C\u0441\u043A\u0438\u0439 crontab \u043F\u0443\u0441\u0442"' : 'cat /etc/crontab 2>/dev/null || echo "# /etc/crontab \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D"';
    const res = await executeOnTarget(PLUGIN_ID, target, cmd);
    const content = res.stdout.endsWith("\n") ? res.stdout : res.stdout + "\n";
    const virtualPath = kind === "user" ? `cron://${target.hostId || "local"}/user-crontab` : `cron://${target.hostId || "local"}/etc/crontab`;
    await cs.openCustomTab?.({
      path: virtualPath,
      name: kind === "user" ? `crontab (${target.hostId || "local"})` : `/etc/crontab (${target.hostId || "local"})`,
      content,
      language: "shell",
      badge: kind === "user" ? "CRON" : "SYS",
      onSave: async (newContent) => {
        const normalized = newContent.endsWith("\n") ? newContent : newContent + "\n";
        const b64 = encodeUtf8Base64(normalized);
        const saveCmd = kind === "user" ? `printf '%s' '${b64}' | base64 -d | crontab -` : `printf '%s' '${b64}' | base64 -d | tee /etc/crontab >/dev/null`;
        const saveRes = await executeOnTarget(PLUGIN_ID, target, saveCmd);
        if (saveRes.exitCode === 0) {
          cs.showNotification?.(`Crontab \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u043F\u0440\u0438\u043C\u0435\u043D\u0451\u043D \u043D\u0430 ${target.label}`, "success");
        } else {
          cs.showNotification?.(`\u041E\u0448\u0438\u0431\u043A\u0430 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u044F crontab: ${saveRes.stderr || saveRes.error}`, "error");
        }
      }
    });
  }
  async function toggleCrontabSplitPanel() {
    const cs = (typeof window !== "undefined" ? window.ConfigStudio : void 0) || globalThis.ConfigStudio;
    panelOpen = !panelOpen;
    cs.toggleSplitPanel({
      id: "crontab-visual-panel",
      pluginId: PLUGIN_ID,
      title: "Crontab \u041A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0442\u043E\u0440",
      icon: "clock",
      open: panelOpen,
      render: (container) => renderCrontabPanel(container)
    });
  }
  async function renderCrontabPanel(container) {
    const cs = (typeof window !== "undefined" ? window.ConfigStudio : void 0) || globalThis.ConfigStudio;
    const targets = await listExecTargets(PLUGIN_ID);
    if (!selectedTarget) selectedTarget = targets[0];
    let builderMode = "daily";
    let everyMin = 15;
    let minuteVal = 0;
    let hourVal = 3;
    let domVal = 1;
    let weekdayVal = "1-5";
    let macroVal = "@reboot";
    let commandInput = "/usr/bin/curl -fsS https://example.com/health";
    const controllers = [];
    const cleanup = () => {
      while (controllers.length > 0) controllers.pop()?.destroy?.();
    };
    const buildExpr = () => {
      switch (builderMode) {
        case "every_n_min":
          return `*/${everyMin} * * * *`;
        case "hourly":
          return `${minuteVal} * * * *`;
        case "daily":
          return `${minuteVal} ${hourVal} * * *`;
        case "weekly":
          return `${minuteVal} ${hourVal} * * ${weekdayVal}`;
        case "monthly":
          return `${minuteVal} ${hourVal} ${domVal} * *`;
        case "macro":
          return macroVal;
      }
    };
    const paint = () => {
      cleanup();
      const file = cs?.getActiveFile?.();
      const content = cs?.getEditor?.()?.getValue?.() ?? cs?.getActiveContent?.() ?? "";
      const isSys = isSystemCrontabPath(file?.path || file?.name);
      const jobs = parseCrontabEntries(content, isSys);
      const expr = buildExpr();
      const humanPreview = humanizeCronExpression(expr);
      const nextRunsPreview = getNextCronRuns(expr, 5);
      container.innerHTML = "";
      const root = document.createElement("div");
      root.className = "cs-cron-panel flex flex-col h-full w-full text-xs select-none";
      root.innerHTML = `
      <div class="p-3 border-b border-base-border bg-base space-y-2 shrink-0">
        <div class="flex flex-wrap items-center gap-1.5">
          <div id="cr-target-host" class="flex-1 min-w-0"></div>
          <div id="cr-load-user-host"></div>
          <div id="cr-load-etc-host"></div>
          <div id="cr-lint-btn-host"></div>
        </div>
      </div>

      <div id="cr-body-scroll-host" class="flex-1 min-h-0"></div>
    `;
      container.appendChild(root);
      controllers.push(
        cs.ui.renderDropdown(root.querySelector("#cr-target-host"), {
          size: "sm",
          value: String(Math.max(0, targets.indexOf(selectedTarget))),
          options: targets.map((t, i) => ({
            value: String(i),
            label: t.label,
            badge: t.mode.toUpperCase(),
            badgeColor: t.mode === "local" ? "blue" : t.mode === "ssh" ? "purple" : "green"
          })),
          onChange: (val) => {
            selectedTarget = targets[Number(val)] || targets[0];
          }
        })
      );
      const bodyScroll = cs.ui.renderScrollArea(root.querySelector("#cr-body-scroll-host"), {
        orientation: "vertical",
        className: "h-full p-3.5"
      });
      controllers.push(bodyScroll);
      const body = bodyScroll.contentEl;
      body.className = "space-y-4";
      body.innerHTML = `
      <!-- \u041F\u0440\u043E\u0441\u0442\u043E\u0439 \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u043E\u0447\u0438\u0442\u0430\u0435\u043C\u044B\u0439 \u043A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0442\u043E\u0440 \u0438\u043D\u0442\u0435\u0440\u0432\u0430\u043B\u043E\u0432 -->
      <div class="cs-cron-card p-3.5 rounded-xl space-y-3">
        <div class="font-bold text-[var(--text-primary)]">\u{1F6E0}\uFE0F \u041F\u0440\u043E\u0441\u0442\u043E\u0439 \u043A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0442\u043E\u0440 \u0440\u0430\u0441\u043F\u0438\u0441\u0430\u043D\u0438\u044F (\u0431\u0435\u0437 \u0446\u0438\u0444\u0440)</div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label class="block text-[11px] text-[var(--text-muted)] mb-1">\u041A\u0430\u043A \u0447\u0430\u0441\u0442\u043E \u0437\u0430\u043F\u0443\u0441\u043A\u0430\u0442\u044C?</label>
            <div id="cr-mode-host"></div>
          </div>

          ${builderMode === "every_n_min" ? `
            <div>
              <label class="block text-[11px] text-[var(--text-muted)] mb-1">\u0418\u043D\u0442\u0435\u0440\u0432\u0430\u043B</label>
              <div id="cr-every-min-host"></div>
            </div>
          ` : builderMode === "macro" ? `
            <div>
              <label class="block text-[11px] text-[var(--text-muted)] mb-1">\u0421\u043E\u0431\u044B\u0442\u0438\u0435</label>
              <div id="cr-macro-host"></div>
            </div>
          ` : `
            <div class="grid grid-cols-2 gap-1.5">
              ${builderMode !== "hourly" ? `
                <div>
                  <label class="block text-[11px] text-[var(--text-muted)] mb-1">\u0427\u0430\u0441</label>
                  <div id="cr-hour-host"></div>
                </div>
              ` : ""}
              <div>
                <label class="block text-[11px] text-[var(--text-muted)] mb-1">\u041C\u0438\u043D\u0443\u0442\u0430</label>
                <div id="cr-min-host"></div>
              </div>
            </div>
          `}
        </div>

        ${builderMode === "weekly" ? `
          <div>
            <label class="block text-[11px] text-[var(--text-muted)] mb-1">\u0414\u043D\u0438 \u043D\u0435\u0434\u0435\u043B\u0438</label>
            <div id="cr-dow-host"></div>
          </div>
        ` : builderMode === "monthly" ? `
          <div>
            <label class="block text-[11px] text-[var(--text-muted)] mb-1">\u0427\u0438\u0441\u043B\u043E \u043C\u0435\u0441\u044F\u0446\u0430</label>
            <div id="cr-dom-host"></div>
          </div>
        ` : ""}

        <div id="cr-cmd-host"></div>

        <div class="p-2.5 rounded-lg bg-black/30 border border-base-border space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span class="font-semibold text-emerald-300">\u{1F4AC} ${escapeHtml(humanPreview)}</span>
            <code class="font-mono text-accent shrink-0">${escapeHtml(expr)}</code>
          </div>
          <div class="text-[10px] text-[var(--text-muted)]">
            \u0411\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0435 \u0437\u0430\u043F\u0443\u0441\u043A\u0438: ${escapeHtml(nextRunsPreview.slice(0, 3).join(" \u2022 "))}
          </div>
        </div>

        <div class="flex justify-end">
          <div id="cr-insert-btn-host"></div>
        </div>
      </div>

      <!-- \u0421\u043F\u0438\u0441\u043E\u043A \u0440\u0430\u0437\u043E\u0431\u0440\u0430\u043D\u043D\u044B\u0445 \u0437\u0430\u0434\u0430\u0447 \u0442\u0435\u043A\u0443\u0449\u0435\u0433\u043E crontab -->
      <div class="space-y-2">
        <div class="font-bold text-[var(--text-primary)]">\u{1F4CB} \u0417\u0430\u0434\u0430\u0447\u0438 \u0432 \u043E\u0442\u043A\u0440\u044B\u0442\u043E\u043C \u0444\u0430\u0439\u043B\u0435 (${jobs.length})</div>
        <div id="cr-jobs-list-host"></div>
      </div>

      ${testOutput ? `<div id="cr-test-log-host"></div>` : ""}
    `;
      const mountSelect = (selector, opts) => {
        const host = body.querySelector(selector);
        if (!host) return;
        controllers.push(
          cs.ui.renderDropdown(host, {
            size: "sm",
            searchable: opts.searchable,
            value: opts.value,
            options: opts.options,
            onChange: opts.onChange
          })
        );
      };
      mountSelect("#cr-mode-host", {
        value: builderMode,
        options: [
          { value: "every_n_min", label: "\u041A\u0430\u0436\u0434\u044B\u0435 N \u043C\u0438\u043D\u0443\u0442" },
          { value: "hourly", label: "\u041A\u0430\u0436\u0434\u044B\u0439 \u0447\u0430\u0441" },
          { value: "daily", label: "\u041A\u0430\u0436\u0434\u044B\u0439 \u0434\u0435\u043D\u044C" },
          { value: "weekly", label: "\u041F\u043E \u0434\u043D\u044F\u043C \u043D\u0435\u0434\u0435\u043B\u0438" },
          { value: "monthly", label: "\u0420\u0430\u0437 \u0432 \u043C\u0435\u0441\u044F\u0446" },
          { value: "macro", label: "\u0421\u043F\u0435\u0446\u0438\u0430\u043B\u044C\u043D\u043E\u0435 \u0441\u043E\u0431\u044B\u0442\u0438\u0435 (@reboot \u0438 \u0434\u0440.)" }
        ],
        onChange: (val) => {
          builderMode = val;
          paint();
        }
      });
      mountSelect("#cr-every-min-host", {
        value: String(everyMin),
        options: [1, 2, 5, 10, 15, 20, 30].map((n) => ({ value: String(n), label: `\u041A\u0430\u0436\u0434\u044B\u0435 ${n} \u043C\u0438\u043D` })),
        onChange: (val) => {
          everyMin = Number(val);
          paint();
        }
      });
      mountSelect("#cr-macro-host", {
        value: macroVal,
        options: Object.entries(CRON_MACROS).map(([k, v]) => ({ value: k, label: `${k} \u2014 ${v.label}` })),
        onChange: (val) => {
          macroVal = val;
          paint();
        }
      });
      mountSelect("#cr-hour-host", {
        value: String(hourVal),
        searchable: true,
        options: Array.from({ length: 24 }, (_, h) => ({ value: String(h), label: `${String(h).padStart(2, "0")}:xx` })),
        onChange: (val) => {
          hourVal = Number(val);
          paint();
        }
      });
      mountSelect("#cr-min-host", {
        value: String(minuteVal),
        options: [0, 5, 10, 15, 20, 30, 45].map((m) => ({ value: String(m), label: `:${String(m).padStart(2, "0")}` })),
        onChange: (val) => {
          minuteVal = Number(val);
          paint();
        }
      });
      mountSelect("#cr-dow-host", {
        value: weekdayVal,
        options: [
          { value: "1-5", label: "\u041F\u043E \u0431\u0443\u0434\u043D\u044F\u043C (\u041F\u043E\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u0438\u043A \u2014 \u041F\u044F\u0442\u043D\u0438\u0446\u0430)" },
          { value: "0,6", label: "\u041F\u043E \u0432\u044B\u0445\u043E\u0434\u043D\u044B\u043C (\u0421\u0443\u0431\u0431\u043E\u0442\u0430 \u0438 \u0412\u043E\u0441\u043A\u0440\u0435\u0441\u0435\u043D\u044C\u0435)" },
          { value: "1", label: "\u041A\u0430\u0436\u0434\u044B\u0439 \u041F\u043E\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u0438\u043A" },
          { value: "5", label: "\u041A\u0430\u0436\u0434\u0443\u044E \u041F\u044F\u0442\u043D\u0438\u0446\u0443" },
          { value: "0", label: "\u041A\u0430\u0436\u0434\u043E\u0435 \u0412\u043E\u0441\u043A\u0440\u0435\u0441\u0435\u043D\u044C\u0435" }
        ],
        onChange: (val) => {
          weekdayVal = val;
          paint();
        }
      });
      mountSelect("#cr-dom-host", {
        value: String(domVal),
        options: [1, 5, 10, 15, 20, 25, 28].map((d) => ({ value: String(d), label: `${d}-\u0433\u043E \u0447\u0438\u0441\u043B\u0430` })),
        onChange: (val) => {
          domVal = Number(val);
          paint();
        }
      });
      const testLogHost = body.querySelector("#cr-test-log-host");
      if (testLogHost && testOutput) {
        controllers.push(
          cs.ui.renderCodeBlock(testLogHost, {
            code: testOutput,
            title: "\u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442 \u0442\u0435\u0441\u0442\u043E\u0432\u043E\u0433\u043E \u0437\u0430\u043F\u0443\u0441\u043A\u0430",
            language: "bash",
            copyable: true,
            wrap: true,
            maxHeight: "160px"
          })
        );
      }
      const jobsHost = body.querySelector("#cr-jobs-list-host");
      if (jobsHost) {
        controllers.push(
          cs.ui.renderList(jobsHost, {
            variant: "cards",
            dense: true,
            emptyTitle: "\u0417\u0430\u0434\u0430\u0447 \u043F\u043E\u043A\u0430 \u043D\u0435\u0442 \u0438\u043B\u0438 \u043E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u0444\u0430\u0439\u043B crontab",
            items: jobs.map((j, idx) => ({
              id: `${idx}:${j.schedule}:${j.command}`,
              title: `\u{1F4AC} ${j.human}`,
              subtitleHtml: `<span class="font-mono text-[11px] break-all"><span class="text-accent">${escapeHtml(j.schedule)}</span> ${j.user ? `<span class="text-amber-300">${escapeHtml(j.user)}</span> ` : ""}${escapeHtml(j.command)}</span>`,
              meta: j.nextRuns.length > 0 ? `\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0435 5 \u0437\u0430\u043F\u0443\u0441\u043A\u043E\u0432: ${j.nextRuns.join(" | ")}` : void 0,
              actions: [
                {
                  label: "\u25B6 \u0422\u0435\u0441\u0442",
                  variant: "secondary",
                  size: "xs",
                  onClick: async () => {
                    const message = `\u0412\u044B\u043F\u043E\u043B\u043D\u0438\u0442\u044C \u043A\u043E\u043C\u0430\u043D\u0434\u0443 \u043D\u0430 \xAB${selectedTarget?.label}\xBB?

${j.command}`;
                    const confirmed = typeof cs.ui?.confirm === "function" ? await cs.ui.confirm({
                      title: "\u0422\u0435\u0441\u0442\u043E\u0432\u044B\u0439 \u0437\u0430\u043F\u0443\u0441\u043A",
                      message,
                      confirmText: "\u0412\u044B\u043F\u043E\u043B\u043D\u0438\u0442\u044C",
                      cancelText: "\u041E\u0442\u043C\u0435\u043D\u0430",
                      variant: "warning"
                    }) : window.confirm(message);
                    if (!confirmed) return;
                    testOutput = `$ ${j.command}
\u0412\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u0438\u0435...`;
                    paint();
                    const res = await executeOnTarget(PLUGIN_ID, selectedTarget, j.command);
                    testOutput = `$ ${j.command}
Exit: ${res.exitCode} (${res.durationMs || 0} ms)
${res.stdout}
${res.stderr}`.trim();
                    paint();
                  }
                }
              ]
            }))
          })
        );
      }
      const loadUserHost = root.querySelector("#cr-load-user-host");
      if (loadUserHost) {
        controllers.push(
          cs.ui.renderButton(loadUserHost, {
            label: "crontab -l",
            variant: "secondary",
            size: "xs",
            onClick: () => loadRemoteCrontab("user")
          })
        );
      }
      const loadEtcHost = root.querySelector("#cr-load-etc-host");
      if (loadEtcHost) {
        controllers.push(
          cs.ui.renderButton(loadEtcHost, {
            label: "/etc/crontab",
            variant: "secondary",
            size: "xs",
            onClick: () => loadRemoteCrontab("etc")
          })
        );
      }
      const lintHost = root.querySelector("#cr-lint-btn-host");
      if (lintHost) {
        controllers.push(
          cs.ui.renderButton(lintHost, {
            label: "\u2713 \u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C",
            variant: "outline",
            size: "xs",
            className: "!text-amber-300 !border-amber-500/30",
            onClick: () => runCrontabLint(true)
          })
        );
      }
      const cmdHost = body.querySelector("#cr-cmd-host");
      const cmdCtrl = cmdHost ? cs.ui.renderInput(cmdHost, {
        label: "\u041A\u043E\u043C\u0430\u043D\u0434\u0430 (\u043F\u043E\u043B\u043D\u044B\u0439 \u043F\u0443\u0442\u044C \u043A \u0431\u0438\u043D\u0430\u0440\u043D\u0438\u043A\u0443)",
        value: commandInput,
        copyable: true,
        className: "font-mono text-[11px]",
        onChange: (val) => {
          commandInput = val;
        }
      }) : null;
      if (cmdCtrl) controllers.push(cmdCtrl);
      const insertBtnHost = body.querySelector("#cr-insert-btn-host");
      if (insertBtnHost) {
        controllers.push(
          cs.ui.renderButton(insertBtnHost, {
            label: "+ \u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0437\u0430\u0434\u0430\u0447\u0443 \u0432 \u0440\u0435\u0434\u0430\u043A\u0442\u043E\u0440",
            variant: "primary",
            size: "sm",
            onClick: () => {
              const cmd = (cmdCtrl?.getValue?.() ?? commandInput).trim() || commandInput;
              const lineToAdd = isSys && expr !== "@reboot" ? `${expr} root ${cmd}` : `${expr} ${cmd}`;
              const editor = cs.getEditor?.();
              const current = editor?.getValue?.() ?? cs.getActiveContent?.() ?? "";
              const next = (current ? current.trimEnd() + "\n" : "") + `# ${humanPreview}
${lineToAdd}
`;
              if (editor?.setValue) editor.setValue(next);
              else cs.setActiveContent?.(next);
              cs.showNotification?.("\u0417\u0430\u0434\u0430\u0447\u0430 \u0434\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u0430 \u0432 crontab", "success");
              paint();
            }
          })
        );
      }
    };
    paint();
  }

  // src/index.ts
  var PLUGIN_ID2 = "crontab";
  function initializePlugin(manifest) {
    const cs = (typeof window !== "undefined" ? window.ConfigStudio : void 0) || globalThis.ConfigStudio;
    if (!cs) {
      console.warn("[Crontab Studio] ConfigStudio API not found.");
      return;
    }
    if (typeof cs.registerOutlineProvider === "function") {
      for (const lang of ["shell", "plaintext", "cron", "crontab", "conf"]) {
        cs.registerOutlineProvider({
          language: lang,
          parse: (content, filename) => isCronFile(filename) ? parseCrontabOutline(content, filename) : []
        });
      }
    }
    cs.registerToolbarButton?.({
      id: `${manifest?.id || PLUGIN_ID2}-action`,
      pluginId: manifest?.id || PLUGIN_ID2,
      label: "Crontab",
      title: "Crontab Studio \u2014 \u041A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0442\u043E\u0440 \u0438\u043D\u0442\u0435\u0440\u0432\u0430\u043B\u043E\u0432 \u0438 Humanizer",
      icon: "clock",
      options: [
        { id: "panel", label: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C Crontab \u041A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0442\u043E\u0440", isDefault: true, onClick: () => toggleCrontabSplitPanel() },
        { id: "load-user", label: "\u0417\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C crontab -l (Local/SSH/Agent)", onClick: () => loadRemoteCrontab("user") },
        { id: "lint", label: "\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C Crontab", onClick: () => runCrontabLint(true) }
      ],
      onClick: () => toggleCrontabSplitPanel()
    });
    cs.registerContextMenu?.({
      id: "crontab-open-panel-ctx",
      pluginId: PLUGIN_ID2,
      label: "\u23F0 \u0420\u0430\u0441\u0448\u0438\u0444\u0440\u043E\u0432\u0430\u0442\u044C \u0438 \u043D\u0430\u0441\u0442\u0440\u043E\u0438\u0442\u044C \u0432 Crontab Studio",
      group: "tools",
      isVisible: (target) => isCronFile(target?.path || target?.name),
      onClick: () => toggleCrontabSplitPanel()
    });
    cs.onFileSave?.((file) => {
      if (isCronFile(file?.path || file?.name)) {
        runCrontabLint(false);
      }
    });
    cs.onFileOpen?.((file) => {
      if (isCronFile(file?.path || file?.name)) {
        setTimeout(() => runCrontabLint(false), 180);
      }
    });
    console.log("[Crontab Studio v1.0.0] Loaded.");
  }
  if (typeof window !== "undefined") {
    initializePlugin();
  }
  return __toCommonJS(index_exports);
})();
