export interface PositionActivity {
  orderId: number | null;
  side: string;
  category: string;
  reason: string | null;
  status: string;
  signalTime: string | null;
  decisionTime: string | null;
  fillTime: string | null;
  requestedQuantity: number;
  filledQuantity: number;
  averageFillPrice: number | null;
  referencePrice: number | null;
  confirmedValue: number | null;
  brokerOrderId: string | null;
  inferredPositionLink: boolean;
}

export interface PositionDetails {
  positionId: number;
  symbol: string;
  status: string;
  managementMode: string;
  buildStage: string | null;
  strategyName: string | null;
  entryTime: string;
  createdAt: string | null;
  updatedAt: string | null;
  exitTime: string | null;
  asOf: string;
  ageBasis: string;
  ageMinutes: number;
  quantity: number;
  originalQuantity: number | null;
  averagePrice: number;
  entryPrice: number | null;
  currentPrice: number | null;
  remainingCapital: number;
  originalCapital: number | null;
  realizedGrossPnl: number;
  unrealizedGrossPnl: number | null;
  transactionCosts: number | null;
  estimatedNetPnl: number | null;
  confirmedSellOrders: number;
  profitHarvestCount: number;
  confirmedSoldQuantity: number;
  protection: {
    firstStop: number | null;
    finalStop: number | null;
    activeStop: number | null;
    initialRunnerProtection: number | null;
    hourlyStructuralStop: number | null;
    stopConfirmation: string;
    plannedDefensiveQuantity: number | null;
    confirmedDefensiveQuantity: number | null;
    pendingExitReason: string | null;
  };
  profitManagement: {
    monitoringActivated: boolean;
    peakCloseGainPercent: number;
    harvestFloorPercent: number;
    plannedQuantity: number;
    confirmedQuantity: number;
    averageFillPrice: number | null;
    realizedGrossPnl: number;
    triggerReason: string | null;
    completedAt: string | null;
    runnerActive: boolean;
    runnerActivatedAt: string | null;
    lastHourlyReview: string | null;
  } | null;
  activities: PositionActivity[];
  notes: string[];
}
