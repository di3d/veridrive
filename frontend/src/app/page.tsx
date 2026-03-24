import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-10">
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-bold text-blue-400">VeriDrive</h1>
        <p className="text-gray-400 text-lg max-w-xl mx-auto">
          Decentralised International Driving Permits on Aptos.
          Issued by national authorities. Verified by anyone, anywhere, instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card
          href="/issue"
          title="Issue IDP"
          description="National authorities issue a permit to a driver's wallet address."
          icon="📋"
        />
        <Card
          href="/verify"
          title="Verify IDP"
          description="Police, rental companies, or anyone can verify a permit instantly."
          icon="✅"
        />
        <Card
          href="/revoke"
          title="Revoke IDP"
          description="Issuing authorities revoke a permit on-chain when required."
          icon="🚫"
        />
      </div>

      <div className="border border-gray-800 rounded-xl p-6 space-y-3 text-sm text-gray-400">
        <h2 className="text-white font-semibold text-base">How it works</h2>
        <ol className="list-decimal list-inside space-y-1">
          <li>A national authority registers as a trusted issuer on Aptos testnet.</li>
          <li>The authority issues a soulbound IDP to a driver's wallet address.</li>
          <li>The IDP is stored on-chain — it cannot be forged or duplicated.</li>
          <li>Anyone can verify validity by entering the driver's wallet address.</li>
          <li>The issuing authority can revoke the IDP at any time (e.g. licence ban).</li>
        </ol>
      </div>
    </div>
  );
}

function Card({
  href,
  title,
  description,
  icon,
}: {
  href: string;
  title: string;
  description: string;
  icon: string;
}) {
  return (
    <Link
      href={href}
      className="border border-gray-800 hover:border-blue-500 rounded-xl p-6 space-y-2 transition group"
    >
      <div className="text-3xl">{icon}</div>
      <div className="font-semibold group-hover:text-blue-400 transition">{title}</div>
      <div className="text-sm text-gray-400">{description}</div>
    </Link>
  );
}
