"use client";

import { useState } from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { buildRevokeIDPPayload, getIDPDetails } from "@/lib/aptos";
import { COUNTRY_CODES } from "@/lib/constants";

export default function RevokePage() {
  const { signAndSubmitTransaction, connected } = useWallet();

  const [driverAddress, setDriverAddress] = useState("");
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof getIDPDetails>>>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");
  const [txHash, setTxHash] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingPreview(true);
    setPreview(null);
    const details = await getIDPDetails(driverAddress);
    setPreview(details);
    setLoadingPreview(false);
  };

  const handleRevoke = async () => {
    if (!connected) return;
    setStatus("pending");
    setErrorMsg("");
    try {
      const payload = buildRevokeIDPPayload(driverAddress);
      const response = await signAndSubmitTransaction({ data: payload, options: { maxGasAmount: 10000 } });
      setTxHash(response.hash);
      setStatus("success");
      setPreview(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.toLowerCase().includes("rejected") || msg.toLowerCase().includes("cancel")) {
        setErrorMsg("Transaction cancelled.");
        setStatus("error");
        return;
      }
      setErrorMsg(msg || "Transaction failed");
      setStatus("error");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Revoke IDP</h1>
        <p className="text-gray-400 text-sm mt-1">
          Connect as the original issuing authority to revoke a permit.
        </p>
      </div>

      {!connected && (
        <div className="bg-yellow-900/30 border border-yellow-700 rounded-lg p-4 text-yellow-300 text-sm">
          Connect your issuer wallet to revoke permits.
        </div>
      )}

      <form onSubmit={handleLookup} className="flex gap-2">
        <input
          type="text"
          required
          placeholder="Driver wallet address (0x...)"
          value={driverAddress}
          onChange={(e) => setDriverAddress(e.target.value)}
          className="input flex-1"
        />
        <button
          type="submit"
          disabled={loadingPreview}
          className="bg-gray-700 hover:bg-gray-600 disabled:opacity-50 px-5 rounded-lg font-semibold transition"
        >
          {loadingPreview ? "…" : "Look up"}
        </button>
      </form>

      {preview && !preview.isRevoked && (
        <div className="border border-gray-700 rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-gray-200">IDP found</h2>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Detail label="Holder" value={preview.holderName} />
            <Detail
              label="Issuing Country"
              value={COUNTRY_CODES[preview.issuingCountry] ?? preview.issuingCountry}
            />
            <Detail label="License Class" value={`Class ${preview.licenseClass}`} />
            <Detail
              label="Expires"
              value={new Date(preview.expiryTimestamp * 1000).toLocaleDateString("en-GB")}
            />
          </div>
          <button
            onClick={handleRevoke}
            disabled={!connected || status === "pending"}
            className="w-full bg-red-700 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed py-2.5 rounded-lg font-semibold transition"
          >
            {status === "pending" ? "Revoking…" : "Revoke this IDP"}
          </button>
        </div>
      )}

      {preview?.isRevoked && (
        <div className="border border-gray-700 rounded-xl p-4 text-gray-400 text-sm">
          This IDP is already revoked.
        </div>
      )}

      {!loadingPreview && preview === null && driverAddress && status !== "success" && (
        <p className="text-gray-500 text-sm">No IDP found for this address.</p>
      )}

      {status === "success" && (
        <div className="bg-green-900/30 border border-green-700 rounded-lg p-4 text-green-300 text-sm space-y-1">
          <p className="font-semibold">IDP successfully revoked.</p>
          <p className="font-mono break-all text-xs text-green-400">Tx: {txHash}</p>
        </div>
      )}

      {status === "error" && (
        <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 text-red-300 text-sm">
          {errorMsg}
        </div>
      )}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-0.5">
      <p className="text-gray-500 text-xs uppercase tracking-wide">{label}</p>
      <p className="text-white font-medium">{value}</p>
    </div>
  );
}
