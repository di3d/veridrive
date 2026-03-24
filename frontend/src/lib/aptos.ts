import { Aptos, AptosConfig, Network } from "@aptos-labs/ts-sdk";
import { CONTRACT_ADDRESS, MODULE_NAME, PACKAGE_NAME } from "./constants";

const config = new AptosConfig({ network: Network.TESTNET });
export const aptos = new Aptos(config);

// -------------------------------------------------------
// View function helpers
// -------------------------------------------------------

export async function isValidIDP(driverAddress: string): Promise<boolean> {
  try {
    const [result] = await aptos.view({
      payload: {
        function: `${CONTRACT_ADDRESS}::${MODULE_NAME}::is_valid_idp`,
        typeArguments: [],
        functionArguments: [CONTRACT_ADDRESS, driverAddress],
      },
    });
    return result as boolean;
  } catch {
    return false;
  }
}

export async function getIDPDetails(driverAddress: string): Promise<{
  holderName: string;
  issuingCountry: string;
  licenseClass: string;
  issuedAt: number;
  expiryTimestamp: number;
  isRevoked: boolean;
} | null> {
  try {
    const result = await aptos.view({
      payload: {
        function: `${CONTRACT_ADDRESS}::${MODULE_NAME}::get_idp_details`,
        typeArguments: [],
        functionArguments: [CONTRACT_ADDRESS, driverAddress],
      },
    });
    return {
      holderName: result[0] as string,
      issuingCountry: result[1] as string,
      licenseClass: result[2] as string,
      issuedAt: Number(result[3]),
      expiryTimestamp: Number(result[4]),
      isRevoked: result[5] as boolean,
    };
  } catch {
    return null;
  }
}

export async function isRegisteredIssuer(issuerAddress: string): Promise<boolean> {
  try {
    const [result] = await aptos.view({
      payload: {
        function: `${CONTRACT_ADDRESS}::${MODULE_NAME}::is_registered_issuer`,
        typeArguments: [],
        functionArguments: [CONTRACT_ADDRESS, issuerAddress],
      },
    });
    return result as boolean;
  } catch {
    return false;
  }
}

// -------------------------------------------------------
// Transaction payload builders (passed to wallet adapter)
// -------------------------------------------------------

export function buildIssueIDPPayload(
  driverAddress: string,
  holderName: string,
  licenseClass: string,
  domesticLicenseHash: string,
  expiryTimestamp: number,
) {
  const hashBytes = Array.from(
    new TextEncoder().encode(domesticLicenseHash)
  );
  return {
    function: `${CONTRACT_ADDRESS}::${MODULE_NAME}::issue_idp` as `${string}::${string}::${string}`,
    typeArguments: [] as [],
    functionArguments: [
      CONTRACT_ADDRESS,
      driverAddress,
      holderName,
      licenseClass,
      hashBytes,
      expiryTimestamp.toString(),
    ],
  };
}

export function buildRevokeIDPPayload(driverAddress: string) {
  return {
    function: `${CONTRACT_ADDRESS}::${MODULE_NAME}::revoke_idp` as `${string}::${string}::${string}`,
    typeArguments: [] as [],
    functionArguments: [CONTRACT_ADDRESS, driverAddress],
  };
}
