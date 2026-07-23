// ####
// TiTLE - CPIs AND Errors
// ####
pub mod constants;
pub mod instructions;
pub mod state;

use anchor_lang::prelude::*;
use anchor_lang::InitSpace;

use anchor_spl::associated_token::AssociatedToken;
use anchor_spl::token::{Mint, Token, TokenAccount};
pub use constants::*;
// pub use error::*;
pub use instructions::*;

declare_id!("2ZbGgWg54Yceuq3svYqsM7Ewksi3apBKv2zsU4enQRRQ");

// Sete standards
const MIN_RATING: u8 = 1;
const MAX_RATING: u8 = 5;
const MAX_TITLE_LEN: usize = 20;
const MAX_DESCRIPTION_LEN: usize = 50;

// TASK:
// - We would be building on top of the movie review programs from previous lessons
// - We will update the program to mint tokens to users when they submit a new movie review

#[program]
pub mod anchor {
    use anchor_spl::token::{mint_to, MintTo};

    use super::*;

    // Initialize a new token mint
    pub fn initialize_token_mint(_ctx: Context<InitializeMint>) -> Result<()> {
        msg!("Token mint initialized");

        Ok(())
    }

    // Add a movie review and mint tokens to the reviewer
    pub fn add_movie_review(
        ctx: Context<AddMovieReviews>,
        title: String,
        description: String,
        rating: u8,
    ) -> Result<()> {
        // Perform some checks
        if rating > MAX_RATING && rating < MIN_RATING {
            return Err(MovieReviewError::InvalidRating.into());
        }

        if title.len() > MAX_TITLE_LEN {
            return Err(MovieReviewError::TitleTooLong.into());
        }

        if description.len() > MAX_DESCRIPTION_LEN {
            return Err(MovieReviewError::DescriptionTooLong.into());
        }

        // Show some logs
        msg!("Add a movie review!");
        msg!("Movie title: {}", title);
        msg!("Movie description: {}", description);
        msg!("Movie rating: {}", rating);

        // Get access to the AddMovieReviews account and assign values to args
        let movie_info = &mut ctx.accounts.movie_review;
        // Let the reviewer be the initializer and payer
        movie_info.reviewer = ctx.accounts.user.key();
        movie_info.rating = rating;
        movie_info.description = description;

        // Declare the token program
        // let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_program = ctx.accounts.token_program.key();

        // Declare the accounts required by the instruction
        let cpi_accounts = MintTo {
            authority: ctx.accounts.mint.to_account_info(),
            to: ctx.accounts.token_account.to_account_info(),
            mint: ctx.accounts.mint.to_account_info(),
        };

        // Create instnces when signing on behalf of the pda
        let bump = ctx.bumps.mint;
        let bump_bytes = [bump]; // store bump in an array
        let seeds = &["mint".as_bytes(), &bump_bytes[..]]; // array of 2 &[u8] slices
        let mint_seeds = &seeds[..]; // slice of &[u8]
        let signer_seeds = &[mint_seeds]; // slice of one signer

        // Create the Cpi Context to take all above as args
        let cpi_ctx = CpiContext::new_with_signer(cpi_program, cpi_accounts, signer_seeds);

        // Get the instruction for minting tokens
        mint_to(cpi_ctx, 10 * 10u64.pow(6))?;

        msg!("Minted tokens!");

        Ok(())
    }

    // Upadte movie reviews
    pub fn update_movie_review(
        ctx: Context<UpdateMovieReviews>,
        title: String,
        description: String,
        rating: u8,
    ) -> Result<()> {
        // Show some logs
        msg!("Upadted movie review!");
        msg!("Movie title: {}", title);
        msg!("Movie description: {}", description);
        msg!("Movie rating: {}", rating);

        // Get access to the AddMovieReviews account and assign values to args
        let movie_info = &mut ctx.accounts.movie_review;
        movie_info.rating = rating;
        movie_info.description = description;

        Ok(())
    }

    // Delete movie reviews
    pub fn delete_movie_review(_ctx: Context<DeleteMovieReviews>, _title: String) -> Result<()> {
        // Show some logs
        msg!("Deleted movie review!");

        Ok(())
    }
}

// We create a InitializeMint context that initializes a new mint
// account using a PDA with the string "mint" as the seed
// Using a PDA as a int authority allows our program to sign for minting tokens
#[derive(Accounts)]
pub struct InitializeMint<'info> {
    #[account(
        init,
        seeds=["mint".as_bytes()],
        bump,
        payer = user,
        mint::decimals = 6,
        mint::authority = mint,
    )]
    // Mint account as a PDA
    pub mint: Account<'info, Mint>,

    // System program
    pub system_program: Program<'info, System>,

    // Token program
    pub token_program: Program<'info, Token>,

    // Rent
    pub rent: Sysvar<'info, Rent>,

    // Payer
    #[account(mut)]
    pub user: Signer<'info>,
}

// Create the properties of the movie review account
#[account]
#[derive(InitSpace)]
pub struct MovieReviewState {
    // the reviewer
    pub reviewer: Pubkey,

    // The title
    #[max_len(20)]
    pub title: String,

    // The description
    #[max_len(50)]
    pub description: String,

    // Rating
    pub rating: u8,
}

// Initialize the accounts so we can assess the MovieReviewState and add a movie review
// Mint tokens to the reviewer
#[derive(Accounts)]
#[instruction(title:String, description:String)]
pub struct AddMovieReviews<'info> {
    #[account(
        init,
        seeds=[title.as_bytes(), user.key().as_ref()],
        bump,
        payer = user,
        space = MovieReviewState::INIT_SPACE + title.len() + description.len(),
    )]
    // PDA
    pub movie_review: Account<'info, MovieReviewState>,

    // Payer
    #[account(mut)]
    pub user: Signer<'info>,

    // System Program
    pub system_program: Program<'info, System>,

    #[account(
        seeds=["mint".as_bytes()],
        bump,
        mut,
    )]
    pub mint: Account<'info, Mint>,

    // token program
    pub token_program: Program<'info, Token>,

    #[account(
        init_if_needed,
        payer = user,
        associated_token::mint = mint,
        associated_token::authority = user,
    )]
    // Token account
    pub token_account: Account<'info, TokenAccount>,

    // Associated token program
    pub associated_token_program: Program<'info, AssociatedToken>,

    // Rent
    pub rent: Sysvar<'info, Rent>,
}

// Update an existing account
#[derive(Accounts)]
#[instruction(title:String)]
pub struct UpdateMovieReviews<'info> {
    #[account(
        mut,
        seeds=[title.as_bytes(), user.key().as_ref()],
        bump,
        realloc = 8 + MovieReviewState::INIT_SPACE,
        realloc::payer = user,
        realloc::zero = true
    )]
    // PDA
    pub movie_review: Account<'info, MovieReviewState>,

    // Payer
    #[account(mut)]
    pub user: Signer<'info>,

    // System Program
    pub system_program: Program<'info, System>,
}

// Delete an existing account
#[derive(Accounts)]
#[instruction(title:String)]
pub struct DeleteMovieReviews<'info> {
    #[account(
        mut,
        seeds=[title.as_bytes(), user.key().as_ref()],
        bump,
        close = user,
    )]
    // PDA
    pub movie_review: Account<'info, MovieReviewState>,

    // Payer
    #[account(mut)]
    pub user: Signer<'info>,

    // System Program
    pub system_program: Program<'info, System>,
}

// Cretae custom errors
#[error_code]
pub enum MovieReviewError {
    #[msg("Must be between 1 to 5")]
    InvalidRating,
    #[msg("Title too long")]
    TitleTooLong,
    #[msg("Description too long")]
    DescriptionTooLong,
}
