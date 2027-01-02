import { useEffect, useRef, useState, type FormEvent, type MouseEvent, type ChangeEvent } from 'react'
import { useAuth } from '../../context/AuthContext'
import subscriptionService from '../../services/subscriptionService'
import AccountView from './AccountView'

const prices: Record<string, { monthly: number; annual: number }> = { learner: { monthly: 30000, annual: 300000 }, advanced: { monthly: 50000, annual: 480000 } }
const money = (n: number) => `UGX ${n.toLocaleString('en-US')}`

export default function Account() {
  const { user } = useAuth()
  const root = useRef<HTMLDivElement>(null)
  const [cycle, setCycle] = useState<'monthly' | 'annual'>('annual')
  const [plan, setPlan] = useState('learner')
  const q = <T extends Element>(s: string) => root.current!.querySelector<T & HTMLElement>(s)
  const all = (s: string, fn: (n: HTMLElement) => void) => root.current!.querySelectorAll<HTMLElement>(s).forEach(fn)

  // Same price refresh as index.html
  useEffect(() => {
    const annual = cycle === 'annual'
    const set = (s: string, text: string, show = true) => all(s, n => { n.textContent = text; n.hidden = !show })
    all('[data-billing-cycle]', b => b.setAttribute('aria-pressed', String(b.dataset.billingCycle === cycle)))
    for (const [key, r] of Object.entries(prices)) {
      const saved = r.monthly * 12 - r.annual
      set(`[data-plan-price="${key}"]`, money(annual ? r.annual / 12 : r.monthly))
      set(`[data-plan-period="${key}"]`, annual ? 'per month, billed annually' : 'per month')
      set(`[data-plan-saving="${key}"]`, `Save ${Number((saved / (r.monthly * 12) * 100).toFixed(1))}%`, annual)
      set(`[data-plan-charge="${key}"]`, `${money(r.annual)} / year`, annual)
    }
    const r = prices[plan], saved = r.monthly * 12 - r.annual
    set('#checkout-amount', money(r[cycle]))
    set('#checkout-billing-detail', annual ? `${money(r.annual / 12)} per month equivalent · Billed once per year` : 'Billed monthly')
    set('#checkout-saving', `Save ${money(saved)} per year (${Number((saved / (r.monthly * 12) * 100).toFixed(1))}%)`, annual)
  }, [cycle, plan, user])

  const click = (e: MouseEvent) => {
    const t = e.target as HTMLElement
    const billing = t.closest<HTMLElement>('[data-billing-cycle]')
    if (billing) setCycle(billing.dataset.billingCycle as 'monthly' | 'annual')
    const dialog = q<HTMLDialogElement>('#plan-comparison')
    if (t.closest('#compare-plans')) dialog?.showModal()
    const checkout = q<HTMLDialogElement>('#subscription-checkout')
    const openCheckout = () => { if (user) checkout?.showModal(); else q('#auth-panel')?.scrollIntoView({ behavior: 'smooth' }) }
    if (t.closest('.comparison-close')) t.closest('dialog')?.close()
    if (t === dialog || t === checkout) (t as HTMLDialogElement).close()
    const choose = t.closest<HTMLElement>('[data-choose-plan]')?.dataset.choosePlan
    if (choose) {
      dialog?.close()
      if (prices[choose]) { setPlan(choose); q<HTMLSelectElement>('#subscription-plan')!.value = choose }
      if (prices[choose]) openCheckout()
      else q('#auth-panel, #account-dashboard')?.scrollIntoView({ behavior: 'smooth' })
    }
    if (t.closest('#subscription-manage')) openCheckout()
  }
  const change = (e: ChangeEvent) => { const t = e.target as unknown as HTMLSelectElement; if (t.id === 'subscription-plan') setPlan(t.value) }
  const submit = async (e: FormEvent) => {
    const form = e.target as HTMLFormElement
    if (form.id !== 'subscription-payment-form') return
    e.preventDefault()
    const status = q('#subscription-payment-status')!
    if (!user) { status.textContent = 'Log in first to subscribe.'; return }
    try { window.location.href = (await subscriptionService.initiate(q<HTMLInputElement>('#discount-code')?.value.trim() || undefined, plan, cycle)).redirect_url }
    catch { status.textContent = 'Payment could not be started. Please try again.' }
  }
  return <div ref={root} onClick={click} onChange={change} onSubmit={submit}><AccountView /></div>
}
