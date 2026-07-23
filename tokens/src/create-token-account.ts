import { getExplorerLink, getKeypairFromFile } from "@solana-developers/helpers";
import { getOrCreateAssociatedTokenAccount } from "@solana/spl-token";
import { Connection, PublicKey, clusterApiUrl } from "@solana/web3.js";

// Create a token account based on the user wallet's address and the token mint address
const connection = new Connection(clusterApiUrl("devnet"));

// Load keypair
const user = await getKeypairFromFile("~/practice.json");

console.log(
    `Loaded our keypair securely, using an env file! Our public key is: ${user.publicKey.toBase58()}`,
);

// Get the token mint address
const tokenMintaccount = new PublicKey("2JeiQkXrXkoAZ8yD6mm2HBoxqFtXtHkfujfzj9A9GLA3");

// Here we are making an associated token account for our own address, but we can
// make an ATA on any other wallet in devnet!
// const recipient = new PublicKey("SOMEONE_ELSES_DEVNET_ADDRESS");
const recipient = user.publicKey;

// Create the ATA to store our tokens
const associatedTokenAccount = await getOrCreateAssociatedTokenAccount(
    connection,
    user,
    tokenMintaccount,
    recipient,
);

console.log(`Token Account: ${associatedTokenAccount.address.toBase58()}`);

const link = getExplorerLink(
    "address",
    associatedTokenAccount.address.toBase58(),
    "devnet",
);

console.log(`Created token account: ${link}`);

// Address = vVm5evyAuDaHowPwqxUETjueDRo3FquWE2nyhSYuHDn



