import { type ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { Address } from 'viem'
import type { SmartAccount } from 'viem/account-abstraction'
import {
  forgetPasskeyWallet,
  loginPasskeyWallet,
  parsePasskeyError,
  passkeyConfigured,
  registerPasskeyWallet,
  restorePasskeyWallet,
} from '@/lib/passkey'

interface PasskeyState {
  configured: boolean
  account: SmartAccount | null
  address: Address | undefined
  busy: boolean
  restoring: boolean
  error: string | undefined
  create: (name: string) => Promise<void>
  login: () => Promise<void>
  logout: () => void
}

const Ctx = createContext<PasskeyState | null>(null)

export function PasskeyProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<SmartAccount | null>(null)
  const [busy, setBusy] = useState(false)
  const [restoring, setRestoring] = useState(passkeyConfigured)
  const [error, setError] = useState<string>()

  useEffect(() => {
    let live = true
    void restorePasskeyWallet().then((a) => {
      if (!live) return
      setAccount(a)
      setRestoring(false)
    })
    return () => {
      live = false
    }
  }, [])

  const run = useCallback(async (fn: () => Promise<SmartAccount>) => {
    setBusy(true)
    setError(undefined)
    try {
      setAccount(await fn())
    } catch (e) {
      setError(parsePasskeyError(e))
    } finally {
      setBusy(false)
    }
  }, [])

  const value = useMemo<PasskeyState>(
    () => ({
      configured: passkeyConfigured,
      account,
      address: account?.address,
      busy,
      restoring,
      error,
      create: (name) => run(() => registerPasskeyWallet(name.trim() || 'Framey')),
      login: () => run(loginPasskeyWallet),
      logout: () => {
        forgetPasskeyWallet()
        setAccount(null)
        setError(undefined)
      },
    }),
    [account, busy, restoring, error, run],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function usePasskeyWallet(): PasskeyState {
  const v = useContext(Ctx)
  if (!v) throw new Error('usePasskeyWallet must be used inside PasskeyProvider')
  return v
}
