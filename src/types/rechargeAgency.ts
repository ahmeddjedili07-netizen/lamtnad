export type RechargeAgencyLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface RechargeAgencyPackage {
  level: RechargeAgencyLevel;
  priceUsd: number;
  baseCoins: number;
  bonusPercent: number; // Original bonus percentage before the +5% boost
  bonusBoostPercent: number; // Fixed 5% boost applied ONLY on bonus value
  originalBonusCoins: number;
  bonusCoinsAfterBoost: number;
  totalCoins: number;
}

export interface RechargeAgencyAccount {
  id: string;
  userId: string;
  ownerName: string;
  agencyName: string;
  level: RechargeAgencyLevel;
  status: 'active' | 'suspended';
  /** Single unified wallet combining base coins + boosted bonus coins + target coins */
  coinBalance: number;
  /** Independent USD financial metrics — never mixed with coinBalance */
  totalProfitsUsd: number;
  availableProfitsUsd: number;
  pendingWithdrawalsUsd: number;
  withdrawnUsd: number;
  totalPackagesPurchased: number;
  totalCoinsSold: number;
  totalTargetCoinsReceived: number;
  createdAt: string;
  updatedAt: string;
}

export type RechargeAgencyLedgerType =
  | 'package_purchase'
  | 'sale'
  | 'target_receive'
  | 'admin_add'
  | 'admin_deduct'
  | 'wallet_spend'
  | 'profit_credit'
  | 'withdrawal_request'
  | 'withdrawal_approved'
  | 'withdrawal_rejected';

export type RechargeAgencyLedgerStatus = 'completed' | 'pending' | 'rejected';

export interface RechargeAgencyLedgerEntry {
  id: string;
  requestId: string;
  agencyId: string;
  agencyName: string;
  type: RechargeAgencyLedgerType;
  status: RechargeAgencyLedgerStatus;
  /** Actor / counterparty */
  senderName: string;
  senderId: string;
  recipientName: string;
  recipientId: string;
  /** Coin delta or transaction amount in coins */
  coinsAmount: number;
  /** USD valuation / profit delta */
  usdAmount: number;
  /** Optional package level */
  packageLevel?: RechargeAgencyLevel;
  baseCoins?: number;
  bonusCoins?: number;
  note: string;
  timestamp: string;
}

export interface AgencyProfitLogEntry {
  id: string;
  requestId: string;
  agencyId: string;
  source: 'target_receive' | 'package_immediate_50';
  sourceLabel: string;
  coinsReference: number;
  usdAmount: number;
  percentageApplied: number;
  senderName: string;
  senderId: string;
  timestamp: string;
}

export interface AgencyWithdrawalRequest {
  id: string;
  requestId: string;
  agencyId: string;
  agencyName: string;
  amountUsd: number;
  method: string;
  destination: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  reviewedAt?: string;
  reviewNote?: string;
}

export interface AgencyPurchaseRequest {
  id: string;
  requestId: string;
  userId: string;
  ownerName: string;
  agencyName: string;
  level: RechargeAgencyLevel;
  priceUsd: number;
  expectedBaseCoins: number;
  expectedBonusCoins: number;
  expectedTotalCoins: number;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  reviewedAt?: string;
  reviewNote?: string;
}

export interface ServerWindowStatus {
  isOpen: boolean;
  serverNowIso: string;
  timeZone: string;
  dayNameEn: string;
  dayNameAr: string;
  formattedLocalDateTime: string;
  hoursUntilNextChange: number;
  minutesUntilNextChange: number;
  nextChangeLabelAr: string;
  allowedDaysAr: string;
}

export interface RechargeAgencySettings {
  timeZone: string;
  /** Base conversion ratio: 50,000 coins = $1.00 (matches Level 1: $250 -> 12,500,000 base coins) */
  coinsPerUsd: number;
  /** Percentage of received target USD value recorded as agency profit */
  targetProfitPercent: number;
  /** Section 8 rule: immediate 50% target credit percentage on package purchase confirmation */
  packageImmediateTargetPercent: number;
}

export interface RechargeAgencyPublicState {
  windowStatus: ServerWindowStatus;
  settings: RechargeAgencySettings;
  packages: RechargeAgencyPackage[];
  agency: RechargeAgencyAccount | null;
  ledger: RechargeAgencyLedgerEntry[];
  profitLogs: AgencyProfitLogEntry[];
  withdrawals: AgencyWithdrawalRequest[];
  pendingPurchaseRequests: AgencyPurchaseRequest[];
}

export interface RechargeAgencyAdminOverview {
  windowStatus: ServerWindowStatus;
  settings: RechargeAgencySettings;
  packages: RechargeAgencyPackage[];
  agencies: RechargeAgencyAccount[];
  ledger: RechargeAgencyLedgerEntry[];
  profitLogs: AgencyProfitLogEntry[];
  withdrawals: AgencyWithdrawalRequest[];
  purchaseRequests: AgencyPurchaseRequest[];
}

export interface AdminAuthStatus {
  configured: boolean;
  source: 'env' | 'claimed' | 'unclaimed';
  authenticated: boolean;
}
