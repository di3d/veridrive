"use client";

import { useWallet } from "@aptos-labs/wallet-adapter-react";

export default function WalletConnect() {
  const { connect, disconnect, account, connected, wallets } = useWallet();

  if (connected && account) {
    const addr = account.address.toString();
    const short = `${addr.slice(0, 6)}…${addr.slice(-4)}`;
    return (
      <button
        onClick={() => disconnect()}
        className="bg-gray-800 hover:bg-gray-700 px-4 py-1.5 rounded-lg text-sm font-mono transition"
      >
        {short} · Disconnect
      </button>
    );
  }

  return (
    <button
      onClick={() => wallets[0] && connect(wallets[0].name)}
      className="bg-blue-600 hover:bg-blue-500 px-4 py-1.5 rounded-lg text-sm font-semibold transition"
    >
      Connect Wallet
    </button>
  );
}
