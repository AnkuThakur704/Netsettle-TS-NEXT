import { MinHeap, MaxHeap } from "./heaps.js";

export type Balance = { uid: string; bal: number };
export type SettlementTransfer = { p: string; r: string; amt: number; paid: boolean };

export function calculateSettlements(balances: Balance[]): SettlementTransfer[] {
  const minHeap = new MinHeap(balances);
  const maxHeap = new MaxHeap(balances);
  const settlements: SettlementTransfer[] = [];

  while (true) {
    const minimum = minHeap.top();
    minHeap.pop();
    const maximum = maxHeap.top();
    maxHeap.pop();

    if (maximum === null || minimum === null) break;
    if (maximum.bal === 0 && minimum.bal === 0) break;

    const amount = Math.min(Math.abs(maximum.bal), Math.abs(minimum.bal));
    settlements.push({ p: minimum.uid, r: maximum.uid, amt: amount, paid: false });
    if (minimum.bal + amount !== 0) {
      minimum.bal += amount;
      minHeap.push(minimum);
    }
    if (maximum.bal - amount !== 0) {
      maximum.bal -= amount;
      maxHeap.push(maximum);
    }
  }

  return settlements;
}
