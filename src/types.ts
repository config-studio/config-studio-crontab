export type { ExecTarget, TargetExecOutput as ExecOutput } from '@config-studio/plugin-sdk';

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
