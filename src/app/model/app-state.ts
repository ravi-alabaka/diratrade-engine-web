import { LogEntry } from "./log-entry";
import { Position } from "./position";
import { ScannedStock } from "./scanned-stock";

export interface SchedulerInfo {
  running?: boolean;
  lastRunTime?: Date;
  delayMs?: number;
  error?: string;
}

export interface ScannerInfo extends SchedulerInfo {
  stocksScanned?: number;
  lastScanTime?: Date;
  stocksScannedToday?: string[];

}

export interface AppState {
  mode?: string;
  status?: string;
  upTime?: string;

  numberOfActiveStocks?: number;
  numberOfOpenPositons?: number;
  numberOfOrdersPlacedToday?: number;
  numberOfPositionsClosedToday?: number;
  totalPnLRealized?: number
  totalPnLUnrealized?: number

  marketData?: SchedulerInfo;
  brokerSync?: SchedulerInfo;
  scanner?: ScannerInfo;
  errors?: LogEntry[];
  warnings?: LogEntry[];
  positions?: Position[];
  activeStocks?: ScannedStock[];

}