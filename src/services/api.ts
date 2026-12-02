import axios from 'axios'
import type {
  ChurnTrendPoint,
  CityRevenue,
  CustomerDetail,
  CustomerListParams,
  CustomerListResponse,
  DashboardInsights,
  DashboardSummary,
  HealthStatus,
  ChurnModelInfo,
  RecommendationOut,
  RevenueRiskAnalytics,
  RiskDistribution,
  SimulatorIn,
  SimulatorOut,
} from '../types'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20_000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export async function getHealth() {
  const { data } = await api.get<HealthStatus>('/api/health')
  return data
}

export async function getDashboardSummary() {
  const { data } = await api.get<DashboardSummary>('/api/dashboard/summary')
  return data
}

export async function getDashboardInsights() {
  const { data } = await api.get<DashboardInsights>('/api/dashboard/insights')
  return data
}

export async function getChurnModel() {
  const { data } = await api.get<ChurnModelInfo>('/api/model')
  return data
}

export async function getChurnTrend() {
  const { data } = await api.get<ChurnTrendPoint[]>('/api/dashboard/churn-trend')
  return data
}

export async function getRiskDistribution() {
  const { data } = await api.get<RiskDistribution>('/api/dashboard/risk-distribution')
  return data
}

export async function getRevenueByCity() {
  const { data } = await api.get<CityRevenue[]>('/api/dashboard/revenue-by-city')
  return data
}

export async function getCustomers(params: CustomerListParams = {}) {
  const { data } = await api.get<CustomerListResponse>('/api/customers', { params })
  return data
}

export async function getCustomer(id: number) {
  const { data } = await api.get<CustomerDetail>(`/api/customers/${id}`)
  return data
}

export async function getRecommendation(id: number) {
  const { data } = await api.get<RecommendationOut>(`/api/customers/${id}/recommendation`)
  return data
}

export async function getRevenueRisk() {
  const { data } = await api.get<RevenueRiskAnalytics>('/api/revenue-risk')
  return data
}

export async function runSimulator(payload: SimulatorIn) {
  const { data } = await api.post<SimulatorOut>('/api/simulator', {
    risk_level: payload.risk_level || null,
    city: payload.city || null,
    segment: payload.segment || null,
    intervention: payload.intervention,
  })
  return data
}

export default api
