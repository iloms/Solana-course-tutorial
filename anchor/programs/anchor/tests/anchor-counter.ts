import * as anchor from "@coral-xyz/anchor"
import { Program } from "@coral-xyz/anchor"
import { expect } from "chai"
import { getAssociatedTokenAddress, getAccount } from "@solana/spl-token"
import { Anchor } from "../../../target/types/anchor"
import { it } from "mocha"


describe("anchor-movie-review", () => {
    // Configure the client to use the local cluster
    const provider = anchor.AnchorProvider.env();
    anchor.setProvider(provider);

    const program = anchor.workspace.Anchor as Program<Anchor>;

    // Cretae instances for the movie review
    const movie_review_properties = {
        title: "Hacker",
        description: "I am the best security researcher",
        rating: 4,
    }

    // The movie PDA
    const [movie_PDA] = anchor.web3.PublicKey.findProgramAddressSync(
        [Buffer.from(movie_review_properties.title), provider.wallet.publicKey.toBuffer()],
        program.programId
    );

    // The mint PDA
    const [mint] = anchor.web3.PublicKey.findProgramAddressSync(
        [Buffer.from("mint")],
        program.programId,
    );

    // Initialize the reward token
    it("Initialize the reward token!", async () => {
        const tx = await program.methods
            .initializeTokenMint()
            .rpc();
        console.log("Your transaction signature is ", tx);
    })

    // Add a movie review and mint token to the reviewer
    it("Movie review is added and token is minted!", async () => {
        // Here we initialize an asscoiated token account for the specified mint and authority
        const tokenAccounts = await getAssociatedTokenAddress(
            mint,
            provider.wallet.publicKey
        );

        const tx = await program.methods
            .addMovieReview(movie_review_properties.title,
                movie_review_properties.description,
                movie_review_properties.rating)
            .accounts({
                token_account: tokenAccounts,
            } as any)
            .rpc();

        console.log("Your transaction signature is ", tx);

        // Perform checks
        const account = await program.account.movieReviewState.fetch(movie_PDA);

        expect(movie_review_properties.title === account.title);
        expect(movie_review_properties.description === account.description);
        expect(movie_review_properties.rating === account.rating);

        // Get token account
        const userAta = await getAccount(provider.connection, tokenAccounts);
        expect(Number(userAta.amount) === 10 * Math.pow(10, 6));

    });

    // Update a movie review
    it("Updated!", async () => {
        // Lets make updates
        const newDescription = "I am the best";
        const newRating = 5;

        const tx = await program.methods
            .updateMovieReview(movie_review_properties.title,
                newDescription,
                newRating
            )
            .rpc();

        console.log("Your transaction signature is ", tx);

        // Perform checks
        const account = await program.account.movieReviewState.fetch(movie_PDA);
        expect(movie_review_properties.title === account.title);
        expect(newDescription === account.description);
        expect(newRating === account.rating);
        expect(account.reviewer === provider.wallet.publicKey);
    });

    // Delete a movie review
    it("Deleted!", async () => {
        const tx = await program.methods
            .deleteMovieReview(movie_review_properties.title)
            .rpc();

        console.log("Your transaction signature is ", tx);
    });

})



// 3vEjHcwM4gi8RneJHnDKyC57kSCbCMDkhvjX4diHF2pdNKKhmje1aZht9jALmQwDnr1himQzcJud95ZxiBgeHsHk
