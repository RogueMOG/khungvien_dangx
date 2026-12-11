import { type Address, type Hex, createPublicClient } from 'viem'
import { arcTestnet } from 'viem/chains'
import {
  type P256Credential,
  type SmartAccount,
  createBundlerClient,
  toWebAuthnAccount,
} from 'viem/account-abstraction'
import {
  WebAuthnMode,
  encodeTransfer,
  toCircleSmartAccount,
  toModularTransport,
  toPasskeyTransport,
  toWebAuthnCredential,
} from '@circle-fin/modular-wallets-core'
import { getUsdc } from '@/onchain-facts'

const clientKey = (import.meta.env.VITE_CLIENT_KEY as string | undefined) ?? ''
const clientUrl = (import.meta.env.VITE_CLIENT_URL as string | undefined) ?? ''

export const passkeyConfigured = Boolean(clientKey && clientUrl)

const STORAGE_KEY = 'framey.passkey.credential'

let cached: {
  passkeyTransport: ReturnType<typeof toPasskeyTransport>
  client: ReturnType<typeof createPublicClient>
  bundler: ReturnType<typeof createBundlerClient>
} | null = null

function clients() {
  if (!passkeyConfigured) throw new Error('PASSKEY_NOT_CONFIGURED')
  if (!cached) {
    const modular = toModularTransport(`${clientUrl}/arcTestnet`, clientKey)
    cached = {
      passkeyTransport: toPasskeyTransport(clientUrl, clientKey),
      client: createPublicClient({ chain: arcTestnet, transport: modular }),
      bundler: createBundlerClient({ chain: arcTestnet, transport: modular }),
    }
  }
  return cached
}

async function accountFrom(credential: P256Credential): Promise<SmartAccount> {
  const { client } = clients()
  return toCircleSmartAccount({ client, owner: toWebAuthnAccount({ credential }) })
}

function save(credential: P256Credential) {
  try {
    // Demo storage. For production keep the credential in an httpOnly cookie instead.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(credential))
  } catch {
    /* storage can be blocked inside a frame; the session just will not survive a reload */
  }
}

export async function registerPasskeyWallet(username: string): Promise<SmartAccount> {
  const credential = await toWebAuthnCredential({ transport: clients().passkeyTransport, mode: WebAuthnMode.Register, username })
  save(credential)
  return accountFrom(credential)
}

export async function loginPasskeyWallet(): Promise<SmartAccount> {
  const credential = await toWebAuthnCredential({ transport: clients().passkeyTransport, mode: WebAuthnMode.Login })
  save(credential)
  return accountFrom(credential)
}

export async function restorePasskeyWallet(): Promise<SmartAccount | null> {
  if (!passkeyConfigured) return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return await accountFrom(JSON.parse(raw) as P256Credential)
  } catch {
    return null
  }
}

export function forgetPasskeyWallet() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore */
  }
}

/** Gasless USDC transfer from the smart account. Gas is sponsored by Circle Gas Station. */
export async function sendUsdcGasless(
  account: SmartAccount,
  to: Address,
  raw: bigint,
  onSubmitted?: () => void,
): Promise<Hex> {
  const usdc = getUsdc(arcTestnet.id)
  if (!usdc) throw new Error('USDC is missing for Arc Testnet')
  const { bundler } = clients()
  const hash = await bundler.sendUserOperation({
    account,
    calls: [encodeTransfer(to, usdc.address as Hex, raw)],
    paymaster: true,
  })
  onSubmitted?.()
  const { receipt } = await bundler.waitForUserOperationReceipt({ hash })
  return receipt.transactionHash
}

export function parsePasskeyError(error: unknown): string {
  const name = error instanceof Error ? error.name : ''
  const message = (error instanceof Error ? error.message : String(error)).toLowerCase()
  if (message.includes('passkey_not_configured')) return 'Chưa cấu hình Client Key cho ví passkey.'
  if (name === 'NotAllowedError') return 'Bạn đã huỷ hoặc hết thời gian xác thực passkey.'
  if (name === 'SecurityError') return 'Passkey bị chặn vì tên miền không khớp. Kiểm tra Passkey Domain trong Circle Console.'
  if (name === 'InvalidStateError') return 'Passkey này đã tồn tại. Hãy chọn "Đăng nhập bằng passkey".'
  if (message.includes('invalid credentials') || message.includes('401')) return 'Client Key không hợp lệ hoặc Allowed Domain chưa khớp hostname của Preview.'
  if (message.includes('aa21') || message.includes('insufficient') || message.includes('exceeds balance')) return 'Ví không đủ USDC để thanh toán.'
  if (message.includes('network') || message.includes('timeout')) return 'Lỗi mạng. Kiểm tra kết nối và thử lại.'
  return 'Có lỗi xảy ra. Vui lòng thử lại.'
}
