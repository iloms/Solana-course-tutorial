import { getExplorerLink, getKeypairFromFile } from "@solana-developers/helpers";
import { getOrCreateAssociatedTokenAccount, transfer } from "@solana/spl-token";
import { Connection, PublicKey, clusterApiUrl } from "@solana/web3.js";

// Configure client for cluster Url
const connection = new Connection(clusterApiUrl("devnet"));

// User
const user = await getKeypairFromFile("~practice.json");

// Recipient
const recipient = new PublicKey("7TfMywozczzK19UTc1JP9tY1Dpgu3ZnB32TrnHD9xA83");

console.log(`The user wallet's publick key is : ${user.publicKey.toBase58()}`);

// token mint of the source
const tokenMintAccount = new PublicKey("2JeiQkXrXkoAZ8yD6mm2HBoxqFtXtHkfujfzj9A9GLA3");

// Decimals of the mint
let MINOR_UNITS = Math.pow(10, 2);

// Wallets public key
// const sender = user.publicKey;

// ATA of the source
const sourceATA = await getOrCreateAssociatedTokenAccount(
    connection,
    user,
    tokenMintAccount,
    user.publicKey,
);

// ATA of the destination
const destinationATA = await getOrCreateAssociatedTokenAccount(
    connection,
    user,
    tokenMintAccount,
    recipient,
);

// Tranafer
const transactionSignature = await transfer(
    connection,
    user,
    sourceATA.address,
    destinationATA.address,
    user.publicKey,
    2 * MINOR_UNITS,
);

// Create a link
const link = getExplorerLink(
    "address",
    transactionSignature,
    "devnet",
);

// Transaction signature
console.log(`Signature: ${link}`);


// signature = 2hj2WP7DiqCngth8CjutMFqzvJd8GV4gJqUy99TqYtLqjXSnDG4RvgWG5pjnkNRqXZf5rYgN4FedXBRacjdLMWcx
