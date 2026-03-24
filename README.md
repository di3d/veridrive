# VeriDrive

A decentralised International Driving Permit (IDP) system built on the Aptos blockchain using the Move language.

## Problem

International Driving Permits are paper-based, easily forged, and have no global verification standard. Foreign police and rental companies have no reliable way to check authenticity or whether a licence has been suspended.

## Solution

VeriDrive allows national authorities to issue tamper-proof IDPs on-chain. Anyone can verify a permit instantly by entering a wallet address — no central server, no trust required.

## How It Works

1. A national authority registers as a trusted issuer on-chain (admin-controlled)
2. The authority issues a soulbound IDP to a driver's wallet address
3. The IDP is stored immutably on Aptos — it cannot be duplicated or forged
4. Anyone can verify validity by entering the driver's wallet address or scanning a QR code
5. The issuing authority can revoke the IDP at any time (e.g. licence ban)

## Features

- **Issue IDP** — registered authorities issue permits to driver wallet addresses
- **Verify IDP** — instant on-chain verification, no wallet needed
- **QR Code** — scan to verify, useful for rental companies and border control
- **Revoke IDP** — issuing authority can revoke permits on-chain
- **Admin panel** — register and deactivate national issuing authorities

## Tech Stack

- **Smart contract:** Move on Aptos (testnet)
- **Frontend:** Next.js 16, Tailwind CSS, TypeScript
- **Wallet:** Petra via `@aptos-labs/wallet-adapter-react`
- **Chain interaction:** `@aptos-labs/ts-sdk`

## Project Structure

```
veridrive/
  contracts/
    Move.toml
    sources/
      veridrive.move       # Core IDP smart contract
  frontend/
    src/
      app/
        page.tsx           # Landing page
        issue/             # Issue IDP
        verify/            # Verify IDP + QR code
        revoke/            # Revoke IDP
        admin/             # Register/deactivate issuers
      components/
        Navbar.tsx
        WalletConnect.tsx
      lib/
        aptos.ts           # Chain interaction helpers
        constants.ts       # Contract address, config
```

## Getting Started

### Prerequisites

- [Aptos CLI](https://aptos.dev/tools/aptos-cli/)
- Node.js 18+
- [Petra Wallet](https://petra.app/) browser extension

### Deploy the contract

```bash
cd contracts
aptos init --network testnet
aptos account fund-with-faucet --account YOUR_ADDRESS
aptos move publish --named-addresses veridrive=YOUR_ADDRESS
```

### Initialise the registry

```bash
aptos move run --function-id YOUR_ADDRESS::idp::initialize --profile default
```

### Register an issuer

```bash
aptos move run --function-id YOUR_ADDRESS::idp::register_issuer \
  --args address:ISSUER_ADDRESS string:SG string:"Singapore Traffic Police" \
  --profile default
```

### Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Update `CONTRACT_ADDRESS` in `frontend/src/lib/constants.ts` with your deployed address.

## Smart Contract

The contract (`veridrive::idp`) exposes:

| Function | Description |
|---|---|
| `initialize` | One-time setup, called by deployer |
| `register_issuer` | Admin registers a national authority |
| `deactivate_issuer` | Admin removes an authority |
| `issue_idp` | Issuer creates an IDP for a driver |
| `revoke_idp` | Issuer revokes a driver's IDP |
| `is_valid_idp` | View — check if an IDP is valid |
| `get_idp_details` | View — fetch full IDP details |
| `is_registered_issuer` | View — check if an address is a valid issuer |
