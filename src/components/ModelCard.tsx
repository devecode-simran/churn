import type { ChurnModelInfo } from '../types'
import { formatNumber, formatPercent } from '../lib/format'

const FEATURE_LABELS: Record<string, string> = {
  recency_days: 'Recency',
  orders_last_30_days: 'Orders / 30 days',
  orders_previous_30_days: 'Orders / prior 30 days',
  frequency_decline: 'Frequency decline',
  average_order_value: 'AOV',
  total_spend: 'Lifetime spend',
  cancellation_rate: 'Cancellations',
  refund_rate: 'Refunds',
  late_delivery_rate: 'Late deliveries',
  cart_abandonment_rate: 'Cart abandonment',
  discount_usage_rate: 'Discount usage',
  tenure_days: 'Tenure',
  city: 'City',
  segment: 'Segment',
}

function labelFor(feature: string) {
  return FEATURE_LABELS[feature] ?? feature.replace(/_/g, ' ')
}

export default function ModelCard({ model }: { model: ChurnModelInfo }) {
  const importances = model.feature_importances ?? []
  const max = Math.max(...importances.map((item) => item.importance), 0.0001)

  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Churn model</p>
          <h2 className="mt-1 text-sm font-semibold text-slate-900">Gradient-boosted 30-day lapse</h2>
          <p className="mt-0.5 max-w-xl text-xs leading-relaxed text-slate-500">
            Trained on features at T−30 to predict whether a customer places zero orders in the next 30 days.
            Scores on this page are that model’s predicted probability.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
          Holdout · {formatNumber(model.test_size)} customers
        </span>
      </div>

      <div className="grid gap-px bg-slate-100 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="ROC-AUC" value={model.roc_auc.toFixed(3)} hint="Ranking quality" />
        <Stat label="PR-AUC" value={model.pr_auc.toFixed(3)} hint="Precision at recall" />
        <Stat
          label="Brier score"
          value={(model.brier_score ?? 0).toFixed(3)}
          hint="Calibration · lower is better"
        />
        <Stat label="Base churn rate" value={formatPercent(model.positive_rate)} hint="In the labeled window" />
      </div>

      {importances.length > 0 ? (
        <div className="px-5 py-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Top drivers (permutation importance)
          </p>
          <ul className="mt-3 space-y-2.5">
            {importances.map((item, index) => (
              <li key={item.feature} className="grid grid-cols-[8.5rem_minmax(0,1fr)_2.5rem] items-center gap-3">
                <span className="truncate text-xs text-slate-600">{labelFor(item.feature)}</span>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="importance-bar h-full rounded-full bg-slate-800"
                    style={{
                      width: `${(item.importance / max) * 100}%`,
                      animationDelay: `${index * 60}ms`,
                    }}
                  />
                </div>
                <span className="text-right text-[11px] tabular-nums text-slate-500">
                  {item.importance.toFixed(3)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  )
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="bg-white px-5 py-4">
      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-slate-400">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums tracking-tight text-slate-900">{value}</p>
      <p className="mt-0.5 text-[11px] text-slate-500">{hint}</p>
    </div>
  )
}
