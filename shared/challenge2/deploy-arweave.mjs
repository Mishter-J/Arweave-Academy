/**
 * Shared Arweave deployment script for Arweave Academy challenge 2 (SSG)
 * submissions.
 *
 * Walks a build output directory, uploads every file via Turbo SDK, generates
 * an Arweave path-manifest, and prints the gateway URL.
 *
 * Prerequisites (add to your package.json dependencies):
 *   "@ardrive/turbo-sdk": "^1.21.0"
 *   "mime-types": "^2.1.35"
 *
 * Usage:
 *   node ../../../shared/challenge2/deploy-arweave.mjs [--dir dist] [--key key.json]
 *
 * Or import as a library:
 *   import { deployToArweave } from "../../../shared/challenge2/deploy-arweave.mjs";
 *   await deployToArweave({ buildDir: "dist", keyPath: "key.json" });
 */

import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import mimeTypes from "mime-types";
import * as TurboSdk from "@ardrive/turbo-sdk";

/**
 * Recursively list all files under `dir`.
 * @param {string} dir
 * @param {string[]} [acc]
 * @returns {string[]}
 */
export function getAllFiles(dir, acc = []) {
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (fs.statSync(full).isDirectory()) {
      getAllFiles(full, acc);
    } else {
      acc.push(full);
    }
  }
  return acc;
}

/**
 * Deploy a build directory to Arweave via Turbo SDK.
 *
 * @param {object} opts
 * @param {string} opts.buildDir  - Path to the built site (default: "dist").
 * @param {string} opts.keyPath   - Path to the Arweave JWK key file (default: "key.json").
 * @param {string} [opts.gateway] - Gateway base URL (default: "https://arweave.developerdao.com").
 * @returns {Promise<string>} The deployment gateway URL.
 */
export async function deployToArweave({
  buildDir = "dist",
  keyPath = "key.json",
  gateway = "https://arweave.developerdao.com",
} = {}) {
  console.log("Deploying website from", buildDir, "...");

  const turbo = TurboSdk.TurboFactory.authenticated({
    privateKey: JSON.parse(fs.readFileSync(keyPath, { encoding: "utf-8" })),
  });

  const uploadResults = [];

  for (const filePath of getAllFiles(buildDir)) {
    console.log(`- ${filePath}`);
    const result = await turbo.uploadFile({
      fileStreamFactory: () => fs.createReadStream(filePath),
      fileSizeFactory: () => fs.statSync(filePath).size,
      dataItemOpts: {
        tags: [
          { name: "Content-Type", value: mimeTypes.lookup(filePath) || "application/octet-stream" },
        ],
      },
    });
    uploadResults.push({
      path: filePath
        .replaceAll(path.sep, "/")
        .replace(buildDir + "/", "")
        .replace(/\/index\.html$/, "/"),
      txId: result.id,
    });
  }

  console.log("- manifest.json");
  const pathManifest = {
    manifest: "arweave/paths",
    version: "0.2.0",
    index: { path: "index.html" },
    paths: uploadResults.reduce(
      (paths, file) => ({ ...paths, [file.path]: { id: file.txId } }),
      {}
    ),
  };

  const manifestPath = path.join(path.dirname(buildDir), "manifest.json");
  fs.writeFileSync(manifestPath, JSON.stringify(pathManifest, null, 2));

  const result = await turbo.uploadFile({
    fileStreamFactory: () => fs.createReadStream(manifestPath),
    fileSizeFactory: () => fs.statSync(manifestPath).size,
    dataItemOpts: {
      tags: [
        { name: "Content-Type", value: "application/x.arweave-manifest+json" },
      ],
    },
  });

  const deploymentIdPath = path.join(path.dirname(buildDir), "deployment-id");
  fs.writeFileSync(deploymentIdPath, result.id);

  const url = `${gateway}/${result.id}`;
  console.log(url);
  return url;
}

// --- CLI entry point ---
const { values } = parseArgs({
  options: {
    dir: { type: "string", default: "dist" },
    key: { type: "string", default: "key.json" },
    gateway: { type: "string", default: "https://arweave.developerdao.com" },
  },
  strict: false,
});

deployToArweave({
  buildDir: values.dir,
  keyPath: values.key,
  gateway: values.gateway,
});
