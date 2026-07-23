import { createMint } from "@solana/spl-token";
import "dotenv/config";
import { Connection, clusterApiUrl } from "@solana/web3.js";
import { getKeypairFromFile, getExplorerLink } from "@solana-developers/helpers";

const connection = new Connection(clusterApiUrl("devnet"));

const user1 = await getKeypairFromFile("~/practice.json");


console.log(
    ` Loaded our keypair securely, using an env file! Our public key is: ${user1.publicKey.toBase58()}`,
);

// This is a shortcut that runs:
// SystemProgram.createAccount()
// token.createInitializeMintInstruction()
// See https://www.soldev.app/course/token-program
const tokenMintA = await createMint(connection,
    user1,
    user1.publicKey,
    null,
    2
);

const linkA = getExplorerLink("address", tokenMintA.toString(), "devnet");

console.log(`Finished! Created token mint: ${linkA}`);

// TokenMintA = 2JeiQkXrXkoAZ8yD6mm2HBoxqFtXtHkfujfzj9A9GLA3