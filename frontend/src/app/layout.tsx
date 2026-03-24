"use client";

import "./globals.css";
import { AptosWalletAdapterProvider } from "@aptos-labs/wallet-adapter-react";
import { Network } from "@aptos-labs/ts-sdk";
import Navbar from "@/components/Navbar";
import SuppressWalletErrors from "@/components/SuppressWalletErrors";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-950 text-white">
        <SuppressWalletErrors />
        <AptosWalletAdapterProvider
          autoConnect={true}
          dappConfig={{ network: Network.TESTNET }}
          onError={(error) => {
            const msg = error instanceof Error ? error.message : String(error);
            if (msg.toLowerCase().includes("rejected") || msg.toLowerCase().includes("cancel")) return;
            console.error(error);
          }}
        >
          <Navbar />
          <main className="max-w-3xl mx-auto px-6 py-12">{children}</main>
        </AptosWalletAdapterProvider>
      </body>
    </html>
  );
}
