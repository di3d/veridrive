"use client";

import { useState } from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { CONTRACT_ADDRESS, MODULE_NAME, COUNTRY_CODES } from "@/lib/constants";

type TxStatus = "idle" | "pending" | "success" | "error";

export default function AdminPage() {
  const { signAndSubmitTransaction, connected, account } = useWallet();

  const [registerForm, setRegisterForm] = useState({
    issuerAddress: "",
    countryCode: "SG",
    authorityName: "",
  });
  const [deactivateAddress, setDeactivateAddress] = useState("");

  const [registerStatus, setRegisterStatus] = useState<TxStatus>("idle");
  const [deactivateStatus, setDeactivateStatus] = useState<TxStatus>("idle");
  const [registerTx, setRegisterTx] = useState("");
  const [deactivateTx, setDeactivateTx] = useState("");
  const [registerError, setRegisterError] = useState("");
  const [deactivateError, setDeactivateError] = useState("");

  const isAdmin = account?.address.toString() === CONTRACT_ADDRESS;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterStatus("pending");
    setRegisterError("");
    try {
      const response = await signAndSubmitTransaction({
        data: {
          function: `${CONTRACT_ADDRESS}::${MODULE_NAME}::register_issuer` as `${string}::${string}::${string}`,
          typeArguments: [],
          functionArguments: [
            CONTRACT_ADDRESS,
            registerForm.issuerAddress,
            registerForm.countryCode,
            registerForm.authorityName,
          ],
        },
        options: { maxGasAmount: 10000 },
      });
      setRegisterTx(response.hash);
      setRegisterStatus("success");
      setRegisterForm({ issuerAddress: "", countryCode: "SG", authorityName: "" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.toLowerCase().includes("rejected") || msg.toLowerCase().includes("cancel")) {
        setRegisterError("Transaction cancelled.");
      } else {
        setRegisterError(msg || "Transaction failed.");
      }
      setRegisterStatus("error");
    }
  };

  const handleDeactivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeactivateStatus("pending");
    setDeactivateError("");
    try {
      const response = await signAndSubmitTransaction({
        data: {
          function: `${CONTRACT_ADDRESS}::${MODULE_NAME}::deactivate_issuer` as `${string}::${string}::${string}`,
          typeArguments: [],
          functionArguments: [CONTRACT_ADDRESS, deactivateAddress],
        },
        options: { maxGasAmount: 10000 },
      });
      setDeactivateTx(response.hash);
      setDeactivateStatus("success");
      setDeactivateAddress("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.toLowerCase().includes("rejected") || msg.toLowerCase().includes("cancel")) {
        setDeactivateError("Transaction cancelled.");
      } else {
        setDeactivateError(msg || "Transaction failed.");
      }
      setDeactivateStatus("error");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Admin</h1>
        <p className="text-gray-400 text-sm mt-1">
          Manage trusted national issuing authorities.
        </p>
      </div>

      {!connected && (
        <div className="bg-yellow-900/30 border border-yellow-700 rounded-lg p-4 text-yellow-300 text-sm">
          Connect your admin wallet to manage issuers.
        </div>
      )}

      {connected && !isAdmin && (
        <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 text-red-300 text-sm">
          Connected wallet is not the contract admin. Switch to the deployer wallet.
        </div>
      )}

      {/* Register Issuer */}
      <section className="border border-gray-800 rounded-xl p-6 space-y-4">
        <h2 className="font-semibold text-lg">Register Issuer</h2>

        <form onSubmit={handleRegister} className="space-y-4">
          <Field label="Issuer Wallet Address">
            <input
              type="text"
              required
              placeholder="0x..."
              value={registerForm.issuerAddress}
              onChange={(e) => setRegisterForm({ ...registerForm, issuerAddress: e.target.value })}
              className="input"
            />
          </Field>

          <Field label="Country">
            <select
              value={registerForm.countryCode}
              onChange={(e) => setRegisterForm({ ...registerForm, countryCode: e.target.value })}
              className="input"
            >
              {Object.entries(COUNTRY_CODES).map(([code, name]) => (
                <option key={code} value={code}>{name} ({code})</option>
              ))}
            </select>
          </Field>

          <Field label="Authority Name">
            <input
              type="text"
              required
              placeholder="e.g. Singapore Traffic Police"
              value={registerForm.authorityName}
              onChange={(e) => setRegisterForm({ ...registerForm, authorityName: e.target.value })}
              className="input"
            />
          </Field>

          <button
            type="submit"
            disabled={!connected || !isAdmin || registerStatus === "pending"}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed py-2.5 rounded-lg font-semibold transition"
          >
            {registerStatus === "pending" ? "Submitting…" : "Register Issuer"}
          </button>
        </form>

        {registerStatus === "success" && (
          <div className="bg-green-900/30 border border-green-700 rounded-lg p-4 text-green-300 text-sm space-y-1">
            <p className="font-semibold">Issuer registered successfully.</p>
            <p className="font-mono break-all text-xs text-green-400">Tx: {registerTx}</p>
          </div>
        )}
        {registerStatus === "error" && (
          <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 text-red-300 text-sm">
            {registerError}
          </div>
        )}
      </section>

      {/* Deactivate Issuer */}
      <section className="border border-gray-800 rounded-xl p-6 space-y-4">
        <h2 className="font-semibold text-lg">Deactivate Issuer</h2>

        <form onSubmit={handleDeactivate} className="space-y-4">
          <Field label="Issuer Wallet Address">
            <input
              type="text"
              required
              placeholder="0x..."
              value={deactivateAddress}
              onChange={(e) => setDeactivateAddress(e.target.value)}
              className="input"
            />
          </Field>

          <button
            type="submit"
            disabled={!connected || !isAdmin || deactivateStatus === "pending"}
            className="w-full bg-red-700 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed py-2.5 rounded-lg font-semibold transition"
          >
            {deactivateStatus === "pending" ? "Submitting…" : "Deactivate Issuer"}
          </button>
        </form>

        {deactivateStatus === "success" && (
          <div className="bg-green-900/30 border border-green-700 rounded-lg p-4 text-green-300 text-sm space-y-1">
            <p className="font-semibold">Issuer deactivated.</p>
            <p className="font-mono break-all text-xs text-green-400">Tx: {deactivateTx}</p>
          </div>
        )}
        {deactivateStatus === "error" && (
          <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 text-red-300 text-sm">
            {deactivateError}
          </div>
        )}
      </section>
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
