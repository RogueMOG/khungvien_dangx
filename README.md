# Framey

Framey lets you drop in a photo, preview 310+ frames on it, and export the result for posts on X, websites and forums. The preview and a 1080px download with a small watermark are free. A 2400px export with no watermark unlocks for one photo with a 0.10 USDC payment on Arc Testnet.

Built with [Arc Studio](https://studio.arc.io)

## Tech stack

- React, TypeScript, Vite, Tailwind CSS
- wagmi, viem and ConnectKit for the wallet and USDC payment
- HTML canvas for rendering frames in the browser (photos never leave your device)

## Development

Prerequisites: [Bun](https://bun.sh).

```bash
bun install
bun run dev
```

Other scripts:

```bash
bun run build       # production build into dist/
bun run check       # lint and typecheck
```

### Environment variables

- `VITE_PAYMENT_RECIPIENT` (optional): wallet address that receives the USDC payments. If unset, the site owner can paste an address in the payment card and it is saved in that browser.
- `VITE_FREE_HD` (optional, testing only): set to `true` to let anyone download the 2400px export without a watermark and without paying. Leave unset in production.
- `VITE_CLIENT_KEY` (optional): Circle Modular Wallets Client Key (`TEST_CLIENT_KEY:...`) that enables creating a wallet with a passkey. In Circle Console set the Client Key Allowed Domain and the Passkey Domain Name to the exact hostname the app is served from.
- `VITE_CLIENT_URL` (optional): Circle Modular Wallets endpoint, `https://modular-sdk.circle.com/v1/rpc/w3s/buidl`.
- `RPC_PROXY_BASE_URL`, `RPC_PROXY_TOKEN`, `RPC_PROXY_CHAINS` (optional outside Arc Studio): RPC proxy provisioned by Arc Studio. The app does not need them to run.
