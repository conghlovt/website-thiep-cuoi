import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { useAdminStore } from '../../store/AdminStoreContext';
import {
  formatDateTime,
  formatNumber,
  formatShortDate,
  formatVnd,
  getInvitationStatusMeta,
  getOrderStatusMeta,
} from '../../utils/formatters';
import { StatusBadge } from '../../components/ui/StatusBadge';
import type { PlanCode } from '../../types/admin';
import { hasVerifiedPayment, verifiedCustomerSpend } from '../../utils/customerPayments';
import { CustomerPackagePanel } from './CustomerPackagePanel';

export function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state, updateCustomerNotes, updateCustomer,adjustPackage } = useAdminStore();

  const customer = state.customers.find((c) => c.id === id);
  const [notes, setNotes] = useState(customer?.notes || '');
  const [noteReason, setNoteReason] = useState('');
  const [reason, setReason] = useState(''), [nextPlan, setNextPlan] = useState<PlanCode|''>(customer&&['FREE','BASIC','VIP'].includes(customer.currentPlan)?customer.currentPlan:'');
  const [packageConfirmed,setPackageConfirmed]=useState(false);

  useEffect(() => {
    if (customer) setNotes(customer.notes);
  }, [customer]);
  useEffect(() => { if (customer) setNextPlan(['FREE','BASIC','VIP'].includes(customer.currentPlan)?customer.currentPlan:''); }, [customer?.id, customer?.currentPlan]);

  if (!customer) {
    return (
      <div className="glass-panel p-8 text-center">
        <h1 className="text-xl font-bold">Không tìm thấy khách hàng</h1>
        <Link to="/admin/customers" className="glass-btn-secondary mt-4 inline-flex px-4 py-2 text-sm">
          Quay về danh sách khách hàng
        </Link>
      </div>
    );
  }

  const invitations = state.invitations.filter((i) => i.customerId === customer.id);
  const orders = state.orders.filter((o) => o.customerId === customer.id);
  const totalSpent = verifiedCustomerSpend(orders);
  const unverified = orders.filter(order => ['PAID', 'PARTIALLY_REFUNDED', 'REFUNDED'].includes(order.paymentStatus) && !hasVerifiedPayment(order)).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/admin/customers"
            aria-label="Quay về danh sách khách hàng"
            className="glass-btn-secondary h-9 w-9 inline-flex items-center justify-center shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-[1.75rem] font-bold leading-snug break-words">{customer.fullName}</h1>
              <StatusBadge
                label={customer.currentPlan}
                tone={customer.currentPlan === 'PREMIUM' ? 'accent' : customer.currentPlan === 'BASIC' ? 'info' : 'neutral'}
              />
            </div>
            <p className="mt-0.5 text-sm tabular-nums break-all" style={{ color: 'var(--lg-ink-secondary)' }}>
              {customer.phone} · {customer.email} · Ngày cưới {customer.weddingDateLabel}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 glass-panel p-5 sm:p-6 space-y-5">
          <h2 className="text-lg font-semibold">Hồ sơ & Ghi chú hỗ trợ</h2>
          <dl className="grid grid-cols-2 gap-4 text-sm pb-4 border-b" style={{ borderColor: 'var(--lg-hairline)' }}>
            <div>
              <dt className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                Tổng chi tiêu đã thu
              </dt>
              <dd className="mt-1 text-xl font-bold tabular-nums">{formatVnd(totalSpent)}</dd>
            </div>
            <div>
              <dt className="text-xs" style={{ color: 'var(--lg-ink-muted)' }}>
                Số thiệp đã tạo
              </dt>
              <dd className="mt-1 text-xl font-bold tabular-nums">{invitations.length}</dd>
            </div>
          </dl>

          {unverified > 0 && <p className="text-sm" style={{ color: 'var(--lg-ink-secondary)' }}>Có {unverified} đơn lịch sử chưa có chứng từ đối soát, chưa tính vào tổng đã thu.</p>}
          <div>
            <label htmlFor="field-customerdetailpage-1" className="block text-xs font-semibold mb-1.5">Ghi chú chăm sóc khách hàng (nội bộ)</label>
            <textarea id="field-customerdetailpage-1"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="glass-input w-full px-3.5 py-2.5 text-sm"
            />
            <button
              type="button"
              disabled={!noteReason.trim()}
              onClick={() => { void updateCustomerNotes(customer.id, notes, noteReason); }}
              className="glass-btn-primary mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-sm cursor-pointer"
            >
              <Save className="h-4 w-4" />
              Lưu ghi chú
            </button>
            <label className="block mt-3 text-xs font-semibold">Lý do lưu ghi chú<input value={noteReason} onChange={event => setNoteReason(event.target.value)} required maxLength={1000} className="glass-input block w-full mt-2 px-3 py-2 text-sm" /></label>
          </div>
          <form className="pt-5 glass-border-t space-y-4" onSubmit={async event => { event.preventDefault(); if (packageConfirmed && nextPlan && await adjustPackage(customer.id, { action: 'ACTIVATE', planCode: nextPlan, reason, confirmed: true })) { setReason('');setPackageConfirmed(false); } }}><h2 className="text-lg font-semibold">Hỗ trợ tài khoản khách hàng</h2><p className="text-xs" style={{ color: 'var(--lg-ink-secondary)' }}>Trạng thái: {customer.accountStatus || 'Chưa ghi nhận'}. Điều chỉnh quyền sử dụng cần lý do và được ghi lịch sử.</p><label className="block text-xs font-semibold">Lý do hỗ trợ<input required maxLength={1000} value={reason} onChange={event => setReason(event.target.value)} className="glass-input block w-full mt-2 px-3 py-2 text-sm" /></label><label className="block text-xs font-semibold">Gói cấp quyền<select value={nextPlan} onChange={event => setNextPlan(event.target.value as PlanCode)} className="glass-input block w-full mt-2 px-3 py-2 text-sm"><option value="" disabled>Chọn gói cấp mới</option>{state.plans.filter(plan=>['FREE','BASIC','VIP'].includes(plan.code)).map(plan => <option key={plan.code} value={plan.code}>{plan.name}</option>)}</select></label><label className="block text-xs"><input type="checkbox" checked={packageConfirmed} onChange={e=>setPackageConfirmed(e.target.checked)}/> Tôi xác nhận điều chỉnh quyền sử dụng; thao tác này không ghi nhận khoản thanh toán.</label><div className="flex flex-wrap gap-2"><button disabled={!packageConfirmed||!nextPlan||reason.trim().length<5} className="glass-btn-primary px-3 py-2 text-xs">Cập nhật quyền sử dụng</button><button type="button" className="glass-btn-secondary px-3 py-2 text-xs" disabled={!reason.trim()} onClick={() => { void updateCustomer(customer.id, 'status', { accountStatus: customer.accountStatus === 'ACTIVE' ? 'LOCKED' : 'ACTIVE', reason }); }}>{customer.accountStatus === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}</button></div></form>
        </section>

        <section className="lg:col-span-7 glass-panel p-5 sm:p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold mb-3">Thiệp khách đã tạo ({invitations.length})</h2>
            {invitations.length === 0 ? (
              <p className="text-sm" style={{ color: 'var(--lg-ink-muted)' }}>
                Khách hàng chưa tạo thiệp nào.
              </p>
            ) : (
              <div className="glass-divide">
                {invitations.map((inv) => {
                  const invStatus = getInvitationStatusMeta(inv.status);
                  return (
                    <Link
                      key={inv.id}
                      to={`/admin/invitations/${inv.id}`}
                      className="py-3 flex items-center justify-between gap-3 glass-row-hover rounded-lg px-2"
                    >
                      <div>
                        <div className="font-semibold text-sm">
                          {inv.groomName} & {inv.brideName}
                        </div>
                        <div className="text-xs font-code" style={{ color: 'var(--lg-ink-muted)' }}>
                          /{inv.slug} · {formatShortDate(inv.weddingDate)}
                        </div>
                      </div>
                      <div className="text-right">
                        <StatusBadge label={invStatus.label} tone={invStatus.tone} />
                        <div className="mt-1 text-xs tabular-nums" style={{ color: 'var(--lg-ink-muted)' }}>
                          {formatNumber(inv.viewCount)} lượt xem
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-5 border-t" style={{ borderColor: 'var(--lg-hairline)' }}>
            <h2 className="text-lg font-semibold mb-3">Lịch sử đơn hàng ({orders.length})</h2>
            {orders.length === 0 ? (
              <p className="text-sm" style={{ color: 'var(--lg-ink-muted)' }}>
                Chưa có đơn hàng được ghi nhận cho khách hàng này.
              </p>
            ) : (
              <div className="glass-divide">
                {orders.map((ord) => {
                  const ordStatus = getOrderStatusMeta(ord.paymentStatus, ord.refundRequested);
                  return (
                    <Link
                      key={ord.id}
                      to={`/admin/orders/${ord.id}`}
                      className="py-3 flex items-center justify-between gap-3 glass-row-hover rounded-lg px-2"
                    >
                      <div className="min-w-0">
                        <div className="font-code font-semibold text-sm break-all">{ord.orderCode}</div>
                        <div className="text-xs tabular-nums" style={{ color: 'var(--lg-ink-muted)' }}>
                          Gói {ord.planCode} · {formatDateTime(ord.createdAt)}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-0.5 tabular-nums shrink-0">
                        <div className="font-semibold text-sm">{formatVnd(ord.amountVnd)}</div>
                        <StatusBadge label={ordStatus.label} tone={ordStatus.tone} />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
      <CustomerPackagePanel userId={customer.id} />
    </div>
  );
}
