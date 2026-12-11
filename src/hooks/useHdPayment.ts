import { useEffect, useRef } from 'react'
import { type Address, erc20Abi } from 'viem'
import { arcTestnet } from 'viem/chains'
import { useAccount, useReadContract, useSwitchChain, useWaitForTransactionReceipt, useWriteContract } from 'wagmi'
import { getUsdc } from '@/onchain-facts'
import { Amount, parseAmount, usdcDecimalsFor } from '@/onchain-money'

export const PAY_CHAIN_ID = arcTestnet.id
export const HD_PRICE = '0.10'

const usdcFact = getUsdc(PAY_CHAIN_ID)
if (!usdcFact) throw new Error('USDC is missing for Arc Testnet in onchain facts')
export const USDC_ADDRESS = usdcFact.address as Address

export function parsePayError(error: unknown): string {
  const message = (error instanceof Error ? error.message : String(error)).toLowerCase()
  if (message.includes('user rejected') || message.includes('denied')) return 'Bạn đã huỷ giao dịch.'
  if (message.includes('insufficient')) return 'Không đủ USDC. Lấy USDC test ở nút "Get test USDC" bên thanh trái.'
  if (message.includes('reverted')) return 'Giao dịch bị từ chối. Thử lại sau.'
  if (message.includes('network') || message.includes('timeout')) return 'Lỗi mạng. Kiểm tra kết nối và thử lại.'
  return 'Có lỗi xảy ra. Vui lòng thử lại.'
}

export function useHdPayment(recipient: Address | undefined, onPaid: (txHash: `0x${string}`) => void) {
  const { address, chainId, isConnected } = useAccount()
  const { switchChain, isPending: switching } = useSwitchChain()
  const { writeContract, data: hash, isPending, error, reset } = useWriteContract()
  const { isLoading: isConfirming, isSuccess, isError: receiptFailed } = useWaitForTransactionReceipt({ hash, chainId: PAY_CHAIN_ID })

  const price = parseAmount(PAY_CHAIN_ID, HD_PRICE)

  const { data: balanceRaw, isLoading: balanceLoading } = useReadContract({
    address: USDC_ADDRESS,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    chainId: PAY_CHAIN_ID,
    query: { enabled: Boolean(address), refetchInterval: 8000 },
  })

  const balance = balanceRaw === undefined ? undefined : Amount.fromRaw(balanceRaw, usdcDecimalsFor(PAY_CHAIN_ID))
  const enoughBalance = balance ? balance.gte(price) : undefined

  const reported = useRef<string | null>(null)
  useEffect(() => {
    if (isSuccess && hash && reported.current !== hash) {
      reported.current = hash
      onPaid(hash)
    }
  }, [isSuccess, hash, onPaid])

  const wrongChain = isConnected && chainId !== PAY_CHAIN_ID

  const pay = () => {
    if (!recipient) return
    if (wrongChain) {
      switchChain({ chainId: PAY_CHAIN_ID })
      return
    }
    writeContract({
      address: USDC_ADDRESS,
      abi: erc20Abi,
      functionName: 'transfer',
      args: [recipient, price.raw],
      chainId: PAY_CHAIN_ID,
    })
  }

  return {
    address,
    isConnected,
    wrongChain,
    switching,
    balance: balance ? balance.toFixed(2) : undefined,
    balanceLoading,
    enoughBalance,
    isPending,
    isConfirming,
    receiptFailed,
    hash,
    error,
    pay,
    reset,
  }
}
