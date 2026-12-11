import { TokenUSDC } from '@web3icons/react'
import { useModal } from 'connectkit'
import { Check, ExternalLink, Loader2, Settings2, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { isAddress } from 'viem'
import { useAccount } from 'wagmi'
import { HD_PRICE, PAY_CHAIN_ID, parsePayError, useHdPayment } from '@/hooks/useHdPayment'
import { usePasskeyWallet } from '@/hooks/usePasskeyWallet'
import { useRecipient } from '@/hooks/useRecipient'
import { buildTxExplorerUrl } from '@/onchain-facts'
import { PasskeyEntry, PasskeyPay } from './PasskeyPanel'

/** Testing switch: set VITE_FREE_HD=true to unlock HD exports without payment. Leave unset in production. */
const FREE_HD = import.meta.env.VITE_FREE_HD === 'true'

interface Props {
  paidTx: `0x${string}` | undefined
  onPaid: (tx: `0x${string}`) => void
  onDownloadHd: () => void
  disabled: boolean
}

export function HdUnlock({ paidTx, onPaid, onDownloadHd, disabled }: Props) {
  const { recipient, locked, save, clear } = useRecipient()
  const { address: wallet } = useAccount()
  const pay = useHdPayment(recipient, onPaid)
  const pk = usePasskeyWallet()
  const { setOpen } = useModal()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')

  if (FREE_HD) {
    return (
      <div className="rounded-2xl p-4" style={{ background: 'rgba(16,97,166,0.07)', border: '1px solid rgba(16,97,166,0.25)' }}>
        <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--accent-hover)' }}>
          <Sparkles className="size-4" /> Chế độ thử: HD miễn phí
        </div>
        <p className="mt-1 text-xs text-pretty" style={{ color: 'var(--muted)' }}>
          Tải ảnh 2400px không watermark, không cần thanh toán. Chỉ dùng để thử nghiệm.
        </p>
        <button
          onClick={onDownloadHd}
          disabled={disabled}
          className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-40"
          style={{ background: 'var(--accent)' }}
        >
          Tải ảnh HD
        </button>
        {disabled && (
          <p className="mt-2 text-xs" style={{ color: 'var(--muted)' }}>
            Chọn ảnh của bạn trước để tải.
          </p>
        )}
      </div>
    )
  }

  if (paidTx) {
    return (
      <div className="rounded-2xl p-4" style={{ background: 'rgba(26,128,71,0.08)', border: '1px solid rgba(26,128,71,0.25)' }}>
        <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--success)' }}>
          <Check className="size-4" /> Đã mở khoá HD cho ảnh này
        </div>
        <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
          Tải không giới hạn với mọi khung, không watermark.
        </p>
        <button
          onClick={onDownloadHd}
          disabled={disabled}
          className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-40"
          style={{ background: 'var(--accent)' }}
        >
          Tải ảnh HD
        </button>
        <a
          href={buildTxExplorerUrl(PAY_CHAIN_ID, paidTx)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1 text-xs font-medium"
          style={{ color: 'var(--accent-hover)' }}
        >
          Xem giao dịch trên ArcScan <ExternalLink className="size-3" />
        </a>
      </div>
    )
  }

  const usingPasskey = Boolean(pk.account) && !pay.isConnected
  const busy = pay.isPending || pay.isConfirming || pay.switching
  const label = !pay.isConnected
    ? 'Kết nối ví để mở khoá'
    : pay.wrongChain
      ? 'Chuyển sang Arc Testnet'
      : pay.isPending
        ? 'Xác nhận trong ví...'
        : pay.isConfirming
          ? 'Đang chờ xác nhận...'
          : `Trả ${HD_PRICE} USDC và mở khoá HD`

  const recipientEditor = (
    <div className="mt-3 rounded-xl p-3" style={{ background: 'var(--surface-muted)' }}>
      <p className="text-xs text-pretty" style={{ color: 'var(--ink-2)' }}>
        Chủ trang chưa đặt ví nhận tiền. Nhập địa chỉ ví sẽ nhận USDC.
      </p>
      <AddressEditor draft={draft} setDraft={setDraft} wallet={wallet} onSave={() => save(draft) && setDraft('')} />
    </div>
  )

  return (
    <div className="inner rounded-2xl p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-sm font-semibold">
            <Sparkles className="size-4" style={{ color: 'var(--accent-hover)' }} /> Xuất HD, không watermark
          </div>
          <p className="mt-1 text-xs text-pretty" style={{ color: 'var(--muted)' }}>
            Một lần thanh toán mở khoá ảnh này với mọi khung, tới 2400px.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <TokenUSDC variant="branded" size={20} />
          <span className="display text-xl font-bold tabular-nums">{HD_PRICE}</span>
        </div>
      </div>

      {usingPasskey ? (
        <PasskeyPay recipient={recipient} disabled={disabled} onPaid={onPaid}>
          {recipientEditor}
        </PasskeyPay>
      ) : !recipient ? (
        recipientEditor
      ) : (
        <>
          <button
            disabled={disabled || busy || (pay.isConnected && !pay.wrongChain && pay.enoughBalance === false)}
            onClick={() => (pay.isConnected ? pay.pay() : setOpen(true))}
            className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white transition-all hover:scale-[1.01] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
            style={{ background: 'var(--accent)' }}
          >
            {busy && <Loader2 className="size-4 animate-spin" />}
            {label}
          </button>

          {disabled && (
            <p className="mt-2 text-xs" style={{ color: 'var(--muted)' }}>
              Chọn ảnh của bạn trước để mở khoá HD.
            </p>
          )}
          {pay.isConnected && (
            <div className="mt-2 flex items-center justify-between text-xs" style={{ color: 'var(--muted)' }}>
              <span>Số dư USDC (Arc Testnet)</span>
              <span className="tabular-nums font-medium" style={{ color: 'var(--ink)' }}>
                {pay.balanceLoading ? '...' : (pay.balance ?? '--')}
              </span>
            </div>
          )}
          {pay.isConnected && !pay.wrongChain && pay.enoughBalance === false && (
            <p className="mt-2 text-xs" style={{ color: 'var(--danger)' }}>
              Không đủ USDC. Dùng nút "Get test USDC" ở thanh bên của Arc Studio để nhận USDC test.
            </p>
          )}
          {pay.error && (
            <p className="mt-2 text-xs" style={{ color: 'var(--danger)' }}>
              {parsePayError(pay.error)}
            </p>
          )}
          {pay.receiptFailed && (
            <p className="mt-2 text-xs" style={{ color: 'var(--danger)' }}>
              Giao dịch thất bại. Bạn chưa bị trừ tiền, hãy thử lại.
            </p>
          )}
        </>
      )}

      {!pay.isConnected && !pk.account && <PasskeyEntry />}

      {recipient && (
        <>
          <div className="mt-3 flex items-center justify-between gap-2 border-t pt-2.5" style={{ borderColor: 'var(--border)' }}>
            <span className="mono truncate text-[11px]" style={{ color: 'var(--subtle)' }}>
              Nhận: {recipient.slice(0, 8)}...{recipient.slice(-6)}
            </span>
            {!locked && (
              <button onClick={() => setEditing((v) => !v)} className="flex min-h-8 items-center gap-1 text-[11px] font-medium" style={{ color: 'var(--accent-hover)' }}>
                <Settings2 className="size-3" /> Đổi ví
              </button>
            )}
          </div>
          {editing && !locked && (
            <div className="mt-2">
              <AddressEditor
                draft={draft}
                setDraft={setDraft}
                wallet={wallet ?? pk.address}
                onSave={() => {
                  if (save(draft)) {
                    setDraft('')
                    setEditing(false)
                  }
                }}
              />
              <button onClick={clear} className="mt-1 text-[11px]" style={{ color: 'var(--danger)' }}>
                Xoá ví nhận
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function AddressEditor({ draft, setDraft, wallet, onSave }: { draft: string; setDraft: (v: string) => void; wallet?: string; onSave: () => void }) {
  const valid = isAddress(draft)
  return (
    <div className="mt-2">
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value.trim())}
        placeholder="0x..."
        spellCheck={false}
        aria-label="Địa chỉ ví nhận USDC"
        className="mono inner min-h-11 w-full rounded-xl px-3 text-xs outline-none focus:ring-2"
        style={{ '--tw-ring-color': 'var(--focus)' } as React.CSSProperties}
      />
      <div className="mt-2 flex gap-2">
        <button
          disabled={!valid}
          onClick={onSave}
          className="min-h-11 flex-1 rounded-xl text-xs font-semibold text-white disabled:opacity-40"
          style={{ background: 'var(--accent)' }}
        >
          Lưu ví nhận
        </button>
        {wallet && (
          <button onClick={() => setDraft(wallet)} className="min-h-11 rounded-xl px-3 text-xs font-medium" style={{ background: 'var(--surface-muted)', color: 'var(--ink-2)' }}>
            Dùng ví đang kết nối
          </button>
        )}
      </div>
    </div>
  )
}
