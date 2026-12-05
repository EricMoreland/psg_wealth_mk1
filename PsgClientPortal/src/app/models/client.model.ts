export interface PortfolioHolding {
  id: number;
  fundName: string;
  assetClass: string;
  currentValue: number;
}

export interface Client {
  id: number;
  fullName: string;
  riskProfile: string;
  isFicaVerified: boolean;
  holdings: PortfolioHolding[];
  totalPortfolioValue?: number;
}