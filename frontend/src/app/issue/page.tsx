"use client";

import { useState } from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { buildIssueIDPPayload } from "@/lib/aptos";
import { LICENSE_CLASSES, COUNTRY_CODES } from "@/lib/constants";

export default function IssuePage() {
  const { signAndSubmitTransaction, connected } = useWallet();

  const [form, setForm] = useState({
    driverAddress: "",
    holderName: "",
    licenseClass: "B",
    domesticLicenseId: "",
    expiryDate: "",
  });
  const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");
  const [txHash, setTxHash] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!connected) return;

    setStatus("pending");
    setErrorMsg("");

    try {
      const expiryTimestamp = Math.floor(new Date(form.expiryDate).getTime() / 1000);
      const payload = buildIssueIDPPayload(
        form.driverAddress,
        form.holderName,
        form.licenseClass,
        form.domesticLicenseId,
        expiryTimestamp,
      );

      const response = await signAndSubmitTransaction({ data: payload, options: { maxGasAmount: 10000 } });
      setTxHash(response.hash);
      setStatus("success");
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
        <h1 className="text-2xl font-bold">Issue IDP</h1>
        <p className="text-gray-400 text-sm mt-1">
          Connect as a registered national authority to issue a permit.
        </p>
      </div>

      {!connected && (
        <div className="bg-yellow-900/30 border border-yellow-700 rounded-lg p-4 text-yellow-300 text-sm">
          Connect your wallet (as a registered issuer) to issue permits.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Driver Wallet Address">
          <input
            type="text"
            required
            placeholder="0x..."
            value={form.driverAddress}
            onChange={(e) => setForm({ ...form, driverAddress: e.target.value })}
            className="input"
          />
        </Field>

        <Field label="Holder Full Name">
          <input
            type="text"
            required
            placeholder="Jane Doe"
            value={form.holderName}
            onChange={(e) => setForm({ ...form, holderName: e.target.value })}
            className="input"
          />
        </Field>

        <Field label="License Class">
          <select
            value={form.licenseClass}
            onChange={(e) => setForm({ ...form, licenseClass: e.target.value })}
            className="input"
          >
            {LICENSE_CLASSES.map((c) => (
              <option key={c} value={c}>Class {c}</option>
            ))}
          </select>
        </Field>

        <Field label="Domestic License ID (hashed on-chain)">
          <input
            type="text"
            required
            placeholder="e.g. SG-1234567A"
            value={form.domesticLicenseId}
            onChange={(e) => setForm({ ...form, domesticLicenseId: e.target.value })}
            className="input"
          />
        </Field>

        <Field label="Expiry Date">
          <input
            type="date"
            required
            value={form.expiryDate}
            onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
            className="input"
          />
        </Field>

        <button
          type="submit"
          disabled={!connected || status === "pending"}
          className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed py-2.5 rounded-lg font-semibold transition"
        >
          {status === "pending" ? "Submitting…" : "Issue IDP"}
        </button>
      </form>

      {status === "success" && (
        <div className="bg-green-900/30 border border-green-700 rounded-lg p-4 text-green-300 text-sm space-y-1">
          <p className="font-semibold">IDP issued successfully.</p>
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="text-sm text-gray-300">{label}</label>
      {children}
    </div>
  );
}
