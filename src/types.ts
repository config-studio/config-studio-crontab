export interface ExecTarget {
  mode: 'local' | 'ssh' | 'agent';
  hostId?: string;
  agentUrl?: string;
  label: string;
}

export interface ExecOutput {
  exitCode: number;
  stdout: string;
  stderr: string;
  durationMs?: number;
  error?: string;
}

export interface CronJobEntry {
  line: number;
  raw: string;
  schedule: string;
  user?: string;
  command: string;
  human: string;
  nextRuns: string[];
  isMacro: boolean;
}

export interface CronWarning {
  line: number;
  column: number;
  message: string;
}
