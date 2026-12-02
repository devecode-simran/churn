export type ChurnRisk = "Low" | "Medium" | "High" | "Critical";

export interface HealthStatus {
  status: string
  service?: string
  environment?: string
  database?: string
}

export interface DashboardSummary {
  total_customers: number;
  active_customers: number;
  churn_rate: number;
  at_risk_customers: number;
  revenue_at_risk: number;
  average_ltv: number;
  high_risk_customers: number;
}

export interface Insight {
  text: string;
}

export interface DashboardInsights {
  insights: Insight[];
}

export interface FeatureImportance {
  feature: string
  importance: number
}

export interface ChurnModelInfo {
  algorithm: string
  label: string
  train_size: number
  test_size: number
  positive_rate: number
  roc_auc: number
  pr_auc: number
  brier_score?: number
  log_loss?: number
  feature_importances?: FeatureImportance[]
}

export interface ChurnTrendPoint {
  month: string;
  churn_rate: number;
  churned_customers: number;
  active_customers: number;
}

export interface RiskDistribution {
  low: number;
  medium: number;
  high: number;
  critical: number;
}

export interface CityRevenue {
  city: string;
  revenue_at_risk: number;
  customers: number;
}

export interface RadarSummary {
  critical: number;
  high: number;
  medium: number;
  revenue_at_risk: number;
}

export interface CustomerListItem {
  id: number;
  name: string;
  city: string | null;
  segment: string | null;
  recency_days?: number;
  orders_last_30_days: number;
  average_order_value: number;
  total_spend?: number;
  churn_probability: number;
  churn_risk: ChurnRisk | string;
  revenue_at_risk: number;
  recommended_action?: string;
}

export interface CustomerListResponse {
  total: number;
  limit: number;
  offset: number;
  sort_by?: string;
  sort_dir?: string;
  summary?: RadarSummary;
  items: CustomerListItem[];
}

export interface CustomerMetrics {
  recency_days: number
  orders_last_30_days: number
  orders_previous_30_days: number
  average_order_value: number
  total_spend: number
  cancellation_rate: number
  refund_rate: number
  late_delivery_rate: number
  cart_abandonment_rate: number
  discount_usage_rate: number
  churn_probability: number
  churn_risk: ChurnRisk | string
  revenue_at_risk: number
}

export interface CustomerDetail {
  id: number
  name: string
  email: string
  city: string | null
  segment: string | null
  signup_date: string | null
  metrics: CustomerMetrics
  churn_probability: number
  churn_risk: ChurnRisk | string
  revenue_at_risk: number
  top_churn_reasons: string[]
}

export interface RecommendationOut {
  intervention: string
  reason: string
  estimated_retention_probability: number
  estimated_revenue_recovered: number
  intervention_cost: number
  net_value: number
  roi: number
}

export interface CustomerListParams {
  risk?: string
  city?: string
  segment?: string
  search?: string
  limit?: number
  offset?: number
  sort_by?: string
  sort_dir?: string
}

export interface RevenueBreakdown {
  label: string
  revenue_at_risk: number
  customers: number
}

export interface RevenueRiskAnalytics {
  total_revenue_at_risk: number
  critical_risk_revenue: number
  high_risk_revenue: number
  potentially_recoverable_revenue: number
  by_city: RevenueBreakdown[]
  by_segment: RevenueBreakdown[]
  by_risk_level: RevenueBreakdown[]
}

export interface SimulatorIn {
  risk_level?: string | null
  city?: string | null
  segment?: string | null
  intervention: string
}

export interface SimulatorOut {
  customers_targeted: number
  baseline_retention: number
  projected_retention: number
  incremental_retention: number
  customers_retained: number
  revenue_recovered: number
  campaign_cost: number
  net_value: number
  roi: number
}
