/**
 * Shared Arweave wallet utilities for Arweave Academy challenge 3 (CSR)
 * submissions.
 *
 * Framework-agnostic helpers for initialising an Arweave client, connecting /
 * creating wallets, querying balances, and formatting addresses.
 *
 * Usage (React example):
 *   import {
 *     createArweaveClient,
 *     connectWalletFromFile,
 *     generateWallet,
 *     getBalance,
 *     formatAddress,
 *     downloadWalletFile,
 *     copyToClipboard,
 *   } from "../../../shared/challenge3/arweave-wallet.js";
 */

import Arweave from "arweave";

/**
 * Create and return an Arweave client instance.
 * @param {object} [opts]
 * @param {string} [opts.host]     - Gateway host (default: "arweave.net").
 * @param {number} [opts.port]     - Gateway port (default: 443).
 * @param {string} [opts.protocol] - "https" | "http" (default: "https").
 * @returns {Arweave}
 */
export function createArweaveClient({
  host = "arweave.net",
  port = 443,
  protocol = "https",
} = {}) {
  return new Arweave({ host, port, protocol });
}

/**
 * Get the AR balance for an address.
 * @param {Arweave} arweave
 * @param {string} address
 * @returns {Promise<string>} Balance in AR.
 */
export async function getBalance(arweave, address) {
  const winston = await arweave.wallets.getBalance(address);
  return arweave.ar.winstonToAr(winston);
}

/**
 * Prompt the user for a JWK key-file and resolve its address.
 * @param {Arweave} arweave
 * @returns {Promise<{jwk: object, address: string}>}
 */
export function connectWalletFromFile(arweave) {
  return new Promise((resolve, reject) => {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";

    input.onchange = function (e) {
      var file = e.target.files[0];
      if (!file) return reject(new Error("No file selected"));

      var reader = new FileReader();
      reader.onload = async function (event) {
        try {
          var jwk = JSON.parse(event.target.result);
          var address = await arweave.wallets.jwkToAddress(jwk);
          resolve({ jwk: jwk, address: address });
        } catch (err) {
          reject(new Error("Invalid wallet file"));
        }
      };
      reader.readAsText(file);
    };

    input.click();
  });
}

/**
 * Generate a new Arweave JWK wallet.
 * @param {Arweave} arweave
 * @returns {Promise<{jwk: object, address: string}>}
 */
export async function generateWallet(arweave) {
  var jwk = await arweave.wallets.generate();
  var address = await arweave.wallets.jwkToAddress(jwk);
  return { jwk: jwk, address: address };
}

/**
 * Trigger a browser download of a JWK wallet file.
 * @param {object} jwk
 * @param {string} [filename]
 */
export function downloadWalletFile(jwk, filename) {
  var name = filename || "arweave-wallet-" + Date.now() + ".json";
  var blob = new Blob([JSON.stringify(jwk)], { type: "application/json" });
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Truncate an Arweave address for display.
 * @param {string} address
 * @param {number} [startChars]
 * @param {number} [endChars]
 * @returns {string}
 */
export function formatAddress(address, startChars, endChars) {
  var s = startChars || 6;
  var e = endChars || 4;
  if (!address || address.length <= s + e) return address;
  return address.slice(0, s) + "..." + address.slice(-e);
}

/**
 * Copy text to clipboard.
 * @param {string} text
 * @returns {Promise<void>}
 */
export async function copyToClipboard(text) {
  await navigator.clipboard.writeText(text);
}
