import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { ScannedStock } from './model/scanned-stock';
import { Position } from './model/position';

function generateMockStocks(count: number): ScannedStock[] {
  const stocks: ScannedStock[] = [];
  for (let i = 1; i <= count; i++) {
    stocks.push({
      symbol: 'STOCK_' + i,
      scanTime: new Date().toISOString(),
      candleSize: 1,
      lastTickTime: new Date().toISOString(),
      price: +(2000 * Math.random()).toFixed(2)
    });
  }
  return stocks;
}

function generateMockPositions(count: number): Position[] {
  const positions: Position[] = [];
  for (let i = 1; i <= count; i++) {
    const pnl = +(500 * Math.random() - 250).toFixed(2);
    positions.push({
      symbol: 'STOCK_' + i,
      avgPrice: +(1000 + 1000 * Math.random()).toFixed(2),
      quantity: Math.floor(10 * Math.random() + 1),
      buildStage: ['BUILDING', 'PARTIAL', 'FULL'][i % 3],
      currentPrice: (1000 + 1000 * Math.random()).toFixed(2),
      pnlUnrealized: pnl.toString(),
      pnlUnRPercent: (pnl / 1000 * 100).toFixed(2),
      pnlRealized: '0',
      harvestCount: 0,
      sltpInit: '950',
      sltpCurrent: '980',
      target: '1200',
      holdingPeriod: Math.floor(120 * Math.random())
    });
  }
  return positions;
}

@Injectable({ providedIn: 'root' })
export class MockApiService {
  private readonly stocks = generateMockStocks(50);
  private readonly positions = generateMockPositions(30);

  getDashboard() {
    return of({ stocks: this.stocks, positions: this.positions }).pipe(delay(300));
  }
}
