import { useCallback, useState } from 'react'
import { type Address, getAddress, isAddress } from 'viem'

const KEY = 'framey.recipient'

function fromEnv(): Address | undefined {
  const v = import.meta.env.VITE_PAYMENT_RECIPIENT as string | undefined
  return v && isAddress(v) ? getAddress(v) : undefined
}

function fromStorage(): Address | undefined {
  try {
    const v = localStorage.getItem(KEY)
    return v && isAddress(v) ? getAddress(v) : undefined
  } catch {
    return undefined
  }
}

/** Where HD payments go: VITE_PAYMENT_RECIPIENT if set, otherwise an address the site owner saves in this browser. */
export function useRecipient() {
  const envValue = fromEnv()
  const [saved, setSaved] = useState<Address | undefined>(fromStorage)

  const save = useCallback((value: string): boolean => {
    if (!isAddress(value)) return false
    const addr = getAddress(value)
    try {
      localStorage.setItem(KEY, addr)
    } catch {
      /* storage can be unavailable in a frame; keep it in memory */
    }
    setSaved(addr)
    return true
  }, [])

  const clear = useCallback(() => {
    try {
      localStorage.removeItem(KEY)
    } catch {
      /* ignore */
    }
    setSaved(undefined)
  }, [])

  return { recipient: envValue ?? saved, locked: Boolean(envValue), save, clear }
}
