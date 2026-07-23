import { getExplorerLink, getKeypairFromFile } from "@solana-developers/helpers";
import { mintTo } from "@solana/spl-token";
import { Connection, PublicKey, clusterApiUrl } from "@solana/web3.js";

// Configure client for cluster
const connection = new Connection(clusterApiUrl("devnet"));

// Generate the keypair
const user = await getKeypairFromFile("~/practice.json");

// Print the public key of the user
console.log(`User's publick key loaded: ${user.publicKey.toBase58()}`);

// Get the token mint address 
const tokenMintaccount = new PublicKey("2JeiQkXrXkoAZ8yD6mm2HBoxqFtXtHkfujfzj9A9GLA3");

// Get the ATA (could be some one elses) to store our tokens
const associatedTokenAccount = new PublicKey("vVm5evyAuDaHowPwqxUETjueDRo3FquWE2nyhSYuHDn");

// the authority
const recipient = user.publicKey;

// Our token has 2 decimal places
const MINOR_UNITS = Math.pow(10, 2);

// Send some tokens to the ATA
const transactionSignature = await mintTo(
    connection,
    user,
    tokenMintaccount,
    associatedTokenAccount,
    recipient,
    10 * MINOR_UNITS,
)

// Get the link 
const link = getExplorerLink(
    "address",
    transactionSignature,
    "devnet",
);

console.log(`Transaction signature: ${link}`);






