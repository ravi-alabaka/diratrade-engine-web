export interface Position {
  entryTime?: string;
  symbol: string;
  avgPrice: number;
  quantity: number;
  buildStage: string;
  currentPrice: string;
  sltpInit?: string;
  sltpCurrent: string;
  target: string;
  holdingPeriod: number;
  pnlUnrealized: string;
  pnlUnRPercent: string;
  pnlRealized: string;
  harvestCount: number;
}
