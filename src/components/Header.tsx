import { ConnectKitButton } from 'connectkit'
import { Fingerprint, Frame, Loader2, LogOut, Wallet } from 'lucide-react'
import { useEffect } from 'react'
import { toast } from 'sonner'
import { usePasskeyWallet } from '@/hooks/usePasskeyWallet'

export function Header() {
  const pk = usePasskeyWallet()

  useEffect(() => {
    if (pk.error) toast.error(pk.error)
  }, [pk.error])

  const onPasskeyLogin = () => {
    if (!pk.configured) {
      toast.error('Chưa có Client Key. Dán TEST_CLIENT_KEY vào VITE_CLIENT_KEY trong .env rồi khởi động lại dev server.')
      return
    }
    void pk.login()
  }

  return (
    <header className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
      <div className="flex items-center gap-2.5">
        <div className="flex size-9 items-center justify-center rounded-xl" style={{ background: 'var(--accent)' }}>
          <Frame className="size-5 text-white" />
        </div>
        <div>
          <div className="display text-lg font-bold leading-none">Framey</div>
          <div className="mt-0.5 text-[11px]" style={{ color: 'var(--muted)' }}>
            Khung ảnh cho bài đăng
          </div>
        </div>
      </div>

      <ConnectKitButton.Custom>
        {({ isConnected, show, truncatedAddress }) => {
          if (!isConnected && pk.address) {
            return (
              <div className="flex items-center gap-2">
                <div className="inner inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold">
                  <Fingerprint className="size-4" />
                  <span className="mono tabular-nums">{`${pk.address.slice(0, 6)}...${pk.address.slice(-4)}`}</span>
                </div>
                <button
                  onClick={pk.logout}
                  aria-label="Đăng xuất passkey"
                  className="inner inline-flex size-11 items-center justify-center rounded-full"
                >
                  <LogOut className="size-4" />
                </button>
              </div>
            )
          }
          return (
            <div className="flex items-center gap-2">
              {!isConnected && !pk.restoring && (
                <button
                  onClick={onPasskeyLogin}
                  disabled={pk.busy}
                  className="inner inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                >
                  {pk.busy ? <Loader2 className="size-4 animate-spin" /> : <Fingerprint className="size-4" />}
                  Đăng nhập passkey
                </button>
              )}
              <button
                onClick={show}
                className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
                style={
                  isConnected
                    ? { background: 'var(--surface-strong)', border: '1px solid var(--border)', color: 'var(--ink)' }
                    : { background: 'var(--accent)', color: '#fff' }
                }
              >
                <Wallet className="size-4" />
                <span className="mono tabular-nums">{isConnected ? truncatedAddress : 'Kết nối ví'}</span>
              </button>
            </div>
          )
        }}
      </ConnectKitButton.Custom>
    </header>
  )
}
