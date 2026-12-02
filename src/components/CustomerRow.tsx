import { ArrowUpRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { CustomerListItem } from '../types'
import { formatINR, formatPercent } from '../lib/format'
import RiskBadge from './RiskBadge'

interface CustomerRowProps {
  customer: CustomerListItem
}

export default function CustomerRow({ customer }: CustomerRowProps) {
  const navigate = useNavigate()
  const href = `/customers/${customer.id}`

  function open() {
    navigate(href)
  }

  return (
    <tr
      onClick={open}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          open()
        }
      }}
      tabIndex={0}
      className="clickable"
    >
      <td>
        <div className="font-medium text-slate-900">{customer.name}</div>
        <div className="text-xs text-slate-500">{customer.segment ?? '—'}</div>
      </td>
      <td className="text-slate-600">{customer.city ?? '—'}</td>
      <td>
        <RiskBadge risk={customer.churn_risk} />
      </td>
      <td className="font-medium tabular-nums text-slate-900">
        {formatPercent(customer.churn_probability)}
      </td>
      <td className="text-right font-medium tabular-nums text-slate-900">
        {formatINR(customer.revenue_at_risk)}
      </td>
      <td className="text-right">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            open()
          }}
          className="btn-secondary h-7 px-2.5 text-xs"
        >
          View
          <ArrowUpRight size={12} />
        </button>
      </td>
    </tr>
  )
}
