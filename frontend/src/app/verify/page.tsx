"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { getIDPDetails, isValidIDP } from "@/lib/aptos";
import { COUNTRY_CODES } from "@/lib/constants";
import { QRCodeSVG } from "qrcode.react";

type IDPResult = {
  holderName: string;
  issuingCountry: string;
  licenseClass: string;
  issuedAt: number;
  expiryTimestamp: number;
  isRevoked: boolean;
  isValid: boolean;
};

export default function VerifyPageWrapper() {
  return <Suspense><VerifyPage /></Suspense>;
}

function VerifyPage() {
  const [address, setAddress] = useState("");
  const [result, setResult] = useState<IDPResult | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchParams = useSearchParams();

  useEffect(() => {
    const param = searchParams.get("address");
    if (param) {
      setAddress(param);
      verify(param);
    }
  }, []);

  const verify = async (addr: string) => {
    setLoading(true);
    setResult(null);
    setNotFound(false);
    const [details, valid] = await Promise.all([getIDPDetails(addr), isValidIDP(addr)]);
    if (!details) setNotFound(true);
    else setResult({ ...details, isValid: valid });
    setLoading(false);
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    verify(address);
  };


  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Verify IDP</h1>
        <p className="text-gray-400 text-sm mt-1">
          No wallet needed. Enter any driver's wallet address to check their permit status.
        </p>
      </div>

      <form onSubmit={handleVerify} className="flex gap-2">
        <input
          type="text"
          required
          placeholder="Driver wallet address (0x...)"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="input flex-1"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-5 rounded-lg font-semibold transition"
        >
          {loading ? "…" : "Check"}
        </button>
      </form>

      {notFound && (
        <div className="border border-gray-700 rounded-xl p-6 text-center text-gray-400">
          No IDP found for this address.
        </div>
      )}

      {result && (
        <div
          className={`border rounded-xl p-6 space-y-4 ${
            result.isValid
              ? "border-green-600 bg-green-900/20"
              : "border-red-600 bg-red-900/20"
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="text-3xl">{result.isValid ? "✅" : "❌"}</span>
            <div>
              <p className={`text-lg font-bold ${result.isValid ? "text-green-400" : "text-red-400"}`}>
                {result.isValid ? "Valid IDP" : result.isRevoked ? "Revoked" : "Expired"}
              </p>
              <p className="text-sm text-gray-400">
                {result.isRevoked
                  ? "This permit has been revoked by the issuing authority."
                  : result.isValid
                  ? "This permit is currently valid."
                  : "This permit has expired."}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <Detail label="Holder" value={result.holderName} />
            <Detail
              label="Issuing Country"
              value={COUNTRY_CODES[result.issuingCountry] ?? result.issuingCountry}
            />
            <Detail label="License Class" value={`Class ${result.licenseClass}`} />
            <Detail label="Issued" value={formatDate(result.issuedAt)} />
            <Detail label="Expires" value={formatDate(result.expiryTimestamp)} />
            <Detail label="Status" value={result.isRevoked ? "Revoked" : "Active"} />
          </div>

          <div className="border-t border-gray-700 pt-4 flex flex-col items-center gap-2">
            <p className="text-xs text-gray-500">Scan to verify on-chain</p>
            <div className="bg-white p-3 rounded-lg">
              <QRCodeSVG
                value={`${typeof window !== "undefined" ? window.location.origin : ""}/verify?address=${address}`}
                size={140}
              />
            </div>
          </div>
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

function formatDate(unix: number) {
  return new Date(unix * 1000).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
