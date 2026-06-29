import { deployToArweave } from "../../../shared/challenge2/deploy-arweave.mjs";

await deployToArweave({ buildDir: "dist", keyPath: "key.json" });
