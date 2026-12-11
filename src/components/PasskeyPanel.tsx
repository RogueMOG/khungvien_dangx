import { Check, Copy, Fingerprint, KeyRound, Loader2, LogOut } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { type Address, erc20Abi } from 'viem'
import { useReadContract } from 'wagmi'
import { HD_PRICE, PAY_CHAIN_ID, USDC_ADDRESS } from '@/hooks/useHdPayment'
import { usePasskeyWallet } from '@/hooks/usePasskeyWallet'
import { parsePasskeyError, sendUsdcGasless } from '@/lib/passkey'
import { Amount, parseAmount, usdcDecimalsFor } from '@/onchain-money'

/** Shown when no wallet is connected: create a wallet with a passkey, or log in to an existing one. */
export function PasskeyEntry() {
  const pk = usePasskeyWallet()
  const [name, setName] = useState('')

  if (pk.restoring) return null

  if (!pk.configured) {
    return (
      <div className="mt-3 rounded-xl p-3 text-xs text-pretty" style={{ background: 'var(--surface-muted)', color: 'var(--muted)' }}>
        <div className="mb-1 flex items-center gap-1.5 font-semibold" style={{ color: 'var(--ink-2)' }}>
          <Fingerprint className="size-4" /> Ví passkey chưa sẵn sàng
        </div>
        Dán Client Key vào <span className="mono">VITE_CLIENT_KEY</span> trong <span className="mono">.env</span>, cấu hình Allowed Domain và Passkey Domain trong Circle Console, rồi khởi động lại dev server.
      </div>
    )
  }

  return (
    <div className="mt-3 rounded-xl p-3" style={{ background: 'var(--surface-muted)' }}>
      <div className="flex items-center gap-1.5 text-sm font-semibold">
        <Fingerprint className="size-4" style={{ color: 'var(--accent-hover)' }} /> Chưa có ví?
      </div>
      <p className="mt-0.5 text-xs text-pretty" style={{ color: 'var(--muted)' }}>
        Tạo ví mới bằng vân tay, khuôn mặt hoặc khoá màn hình. Không cần cài ví, không phí gas.
      </p>
      <input
        value={name}
        onChange={(e) => setName(e.target.value.slice(0, 32))}
        placeholder="Tên cho passkey (tuỳ chọn)"
        aria-label="Tên passkey"
        className="inner mt-2 min-h-11 w-full rounded-xl px-3 text-sm outline-none focus:ring-2"
        style={{ '--tw-ring-color': 'var(--focus)' } as React.CSSProperties}
      />
      <button
        onClick={() => void pk.create(name)}
        disabled={pk.busy}
        className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white transition-all active:scale-[0.99] disabled:opacity-50"
        style={{ background: 'var(--accent)' }}
      >
        {pk.busy ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />}
        {pk.busy ? 'Đang chờ passkey...' : 'Tạo ví bằng passkey'}
      </button>
      <button
        onClick={() => void pk.login()}
        disabled={pk.busy}
        className="mt-1.5 min-h-11 w-full rounded-xl text-xs font-medium disabled:opacity-50"
        style={{ color: 'var(--accent-hover)' }}
      >
        Đã có passkey? Đăng nhập
      </button>
      {pk.error && (
        <p className="mt-1 text-xs" style={{ color: 'var(--danger)' }}>
          {pk.error}
        </p>
      )}
    </div>
  )
}

interface PayProps {
  recipient: Address | undefined
  disabled: boolean
  onPaid: (tx: `0x${string}`) => void
  /** rendered when no payout address exists yet */
  children?: React.ReactNode
}

/** Pay the HD price from the passkey smart account. Gas is sponsored. */
export function PasskeyPay({ recipient, disabled, onPaid, children }: PayProps) {
  const pk = usePasskeyWallet()
  const [phase, setPhase] = useState<'idle' | 'signing' | 'confirming'>('idle')
  const [error, setError] = useState<string>()
  const [copied, setCopied] = useState(false)

  const price = parseAmount(PAY_CHAIN_ID, HD_PRICE)
  const { data: balanceRaw, isLoading } = useReadContract({
    address: USDC_ADDRESS,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: pk.address ? [pk.address] : undefined,
    chainId: PAY_CHAIN_ID,
    query: { enabled: Boolean(pk.address), refetchInterval: 6000 },
  })
  const balance = balanceRaw === undefined ? undefined : Amount.fromRaw(balanceRaw, usdcDecimalsFor(PAY_CHAIN_ID))
  const enough = balance ? balance.gte(price) : undefined

  if (!pk.account || !pk.address) return null

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pk.address ?? '')
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      toast.error('Không sao chép được. Hãy chọn và sao chép thủ công.')
    }
  }

  const pay = async () => {
    if (!recipient || !pk.account) return
    setError(undefined)
    setPhase('signing')
    try {
      const tx = await sendUsdcGasless(pk.account, recipient, price.raw, () => setPhase('confirming'))
      onPaid(tx)
    } catch (e) {
      setError(parsePasskeyError(e))
    } finally {
      setPhase('idle')
    }
  }

  const busy = phase !== 'idle'

  return (
    <div className="mt-3">
      <div className="rounded-xl p-3" style={{ background: 'var(--surface-muted)' }}>
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--ink-2)' }}>
            <Fingerprint className="size-4" /> Ví passkey (Arc Testnet)
          </span>
          <button onClick={pk.logout} className="flex min-h-8 items-center gap-1 text-[11px] font-medium" style={{ color: 'var(--muted)' }}>
            <LogOut className="size-3" /> Đăng xuất
          </button>
        </div>
        <button onClick={() => void copy()} className="mono mt-1.5 flex min-h-8 w-full items-center justify-between gap-2 text-left text-[11px]" style={{ color: 'var(--ink)' }} aria-label="Sao chép địa chỉ ví">
          <span className="break-all">{pk.address}</span>
          {copied ? <Check className="size-3.5 shrink-0" style={{ color: 'var(--success)' }} /> : <Copy className="size-3.5 shrink-0" />}
        </button>
        <div className="mt-1.5 flex items-center justify-between text-xs" style={{ color: 'var(--muted)' }}>
          <span>Số dư USDC</span>
          <span className="tabular-nums font-medium" style={{ color: 'var(--ink)' }}>
            {isLoading ? '...' : (balance?.toFixed(2) ?? '--')}
          </span>
        </div>
      </div>

      {!recipient ? (
        children
      ) : (
        <>
          <button
            onClick={() => void pay()}
            disabled={disabled || busy || enough === false}
            className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white transition-all hover:scale-[1.01] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
            style={{ background: 'var(--accent)' }}
          >
            {busy && <Loader2 className="size-4 animate-spin" />}
            {phase === 'signing' ? 'Xác nhận bằng passkey...' : phase === 'confirming' ? 'Đang chờ xác nhận...' : `Trả ${HD_PRICE} USDC (miễn phí gas)`}
          </button>
          {disabled && (
            <p className="mt-2 text-xs" style={{ color: 'var(--muted)' }}>
              Chọn ảnh của bạn trước để mở khoá HD.
            </p>
          )}
          {enough === false && (
            <p className="mt-2 text-xs text-pretty" style={{ color: 'var(--danger)' }}>
              Ví chưa đủ USDC. Sao chép địa chỉ ví ở trên và nạp USDC test vào đó (Arc Testnet).
            </p>
          )}
          {error && (
            <p className="mt-2 text-xs" style={{ color: 'var(--danger)' }}>
              {error}
            </p>
          )}
        </>
      )}
    </div>
  )
}
