const MAX_ATTEMPTS = 7;

let user_attempts = 0;
let user_won = false;
let computer_attempts = 0;
let computer_won = false;
let secret; // Store computer's secret number 
let user_turn_finished = false;

// ------------------------ ALGORITHM 1 -----------------------------------------

// Builds a list of every valid secret number:
function generate_all_nums() {
    let nums = [];

    for (let a = 1; a < 10; a++) {
        for (let b = 1; b < 10; b++) {
            for (let c = 1; c < 10; c++) {
                // Only append number if all three digits are different
                if (a !== b && a !== c && b !== c) {
                    nums.push([a, b, c]);
                }
            }
        }
    }

    return nums;
}

// Picks a random number from a list of candidates.
function select_guess(nums) {
    return nums[Math.floor(Math.random() * nums.length)];
}

// -----------------------------------------------------------------------------

// ------------------------ ALGORITHM 2 -----------------------------------------

// Compares a guess to a secret and counts the matching digits.
function evaluate_feedback(guess, secret) {
    let plus_count = 0; // Number of correct digit in the correct position
    let minus_count = 0; // Number of correct digit in the wrong position

    for (let i = 0; i < guess.length; i++) {
        if (guess[i] === secret[i]) {
            plus_count++;
        } else if (secret.includes(guess[i])) {
            minus_count++;
        }
    }

    return [plus_count, minus_count];
}

// -----------------------------------------------------------------------------

// Filters the list of possible numbers based on the feedback received for a guess.
function update_candidates(plus_count, minus_count, guess, possible_nums) {
    return possible_nums.filter(num => {
        let feedback = evaluate_feedback(guess, num);

        return feedback[0] === plus_count &&
               feedback[1] === minus_count;
    });
}

// Converts the user's typed feedback (like "+-" or "0") into [plus_count, minus_count] format, or null if invalid
function parse_feedback(feedback) {
    feedback = feedback.trim();

    if (feedback === "0") {
        return [0, 0];
    }

    // Validate input: must be 1-3 characters of "+" or "-" only
    if (
        !feedback ||
        feedback.length > 3 ||
        ![...feedback].every(ch => ch === "+" || ch === "-")
    ) {
        return null;
    }

    // Count how many of each symbol were typed
    let plus_count = [...feedback].filter(ch => ch === "+").length;
    let minus_count = [...feedback].filter(ch => ch === "-").length;

    // A 3-digit number can't have more than 3 matches in total
    if (plus_count + minus_count > 3) {
        return null;
    }

    // Two right places and one wrong place with only 3 digits cannot occur.
    if (plus_count === 2 && minus_count === 1) {
        return null;
    }

    return [plus_count, minus_count];
}

function format_num(digits) {
    return digits.join("");
}

// Turns counts into text e.g. "+-", or "0" when nothing matched
function format_feedback(plus_count, minus_count) {
    return "+".repeat(plus_count) + "-".repeat(minus_count) || "0";
}

// Adds a line to the history log on the page and scrolls to the newest entry
function add_history(message) {
    let history = document.getElementById("history");
    history.insertAdjacentHTML("beforeend", "<p>" + message + "</p>");
    history.scrollTop = history.scrollHeight;
}

// ----------------------------------- PLAY USER TURN ---------------------------------------------------

function get_user_guess() {
    let user_input = document.getElementById("guess-input").value.trim();

    if (user_input.length === 3 && /^[1-9]{3}$/.test(user_input) && new Set(user_input).size === 3) {
        return [...user_input].map(Number);  // Convert to array in format [1, 2, 3]
    }

    return null;
}

function play_user_turn() {
    // Ignore clicks after the user's turn has ended
    if (user_turn_finished) {
        return;
    }

    let user_guess = get_user_guess();

    // Show an error and stop if the guess isn't valid
    if (user_guess === null) {
        document.getElementById("feedback").textContent =
            "Invalid guess. Enter 3 different digits from 1 to 9.";
        return;
    }

    // Compare the guess to the computer's secret number
    let [plus_count, minus_count] = evaluate_feedback(user_guess, secret);

    add_history("Your guess: " + format_num(user_guess) + " → Feedback: " + format_feedback(plus_count, minus_count));

    user_attempts++;

    document.getElementById("guess-input").value = "";

    document.getElementById("attempts").textContent =
        "Attempts remaining: " + (MAX_ATTEMPTS - user_attempts);

    document.getElementById("feedback").textContent =
        "Correct position: " + plus_count +
        " | Wrong position: " + minus_count;

    if (plus_count === 3) {
        // All three digits correct and in place: the user wins
        user_won = true;
        user_turn_finished = true;

        document.getElementById("feedback").textContent = "You win!";

    } else if (user_attempts === MAX_ATTEMPTS) {
        user_turn_finished = true;

        document.getElementById("feedback").textContent =
            "You ran out of attempts! The number was " + format_num(secret);
    }

    // When the user's turn ends, lock the guess controls and unlock the button that starts the computer's turn
    if (user_turn_finished) {
        document.getElementById("guess-input").disabled = true;
        document.getElementById("submit-guess").disabled = true;
        document.getElementById("next-turn").disabled = false;
    }
}

// --------------------------------------------------------------------------------------------------

// ----------------------------------- PLAY COMPUTER TURN ---------------------------------------------------

// Shows the computer's guess inside the prompt so it is always visible
function get_user_feedback(guess, attempt_number) {
    while (true) {
        let feedback = prompt(
            "Guess " + attempt_number + " of " + MAX_ATTEMPTS + "\n" +
            "Computer guesses: " + format_num(guess) + "\n\n" +
            "Enter feedback (+ = right place, - = wrong place, 0 = no matches):"
        );

        // Pressing Cancel returns null
        if (feedback === null) {
            return null;
        }

        let parsed = parse_feedback(feedback);

        if (parsed !== null) {
            return parsed;
        }

        // Invalid input: warn the user and ask again
        alert(
            "Invalid feedback for " + format_num(guess) +
            ". Use + and - (for example +-) or 0."
        );
    }
}

function play_computer_turn() {
    // ------------------------ ALGORITHM 3 -----------------------------------------
    let attempts = 0;
    let won = false;
    let cancelled = false;

    // Start with every possible secret number as a candidate
    let possible_nums = generate_all_nums();

    while (attempts < MAX_ATTEMPTS) {
        // Pick a random guess from the remaining candidates
        let guess = select_guess(possible_nums);

        add_history("Computer's guess: " + format_num(guess));

        let feedback = get_user_feedback(guess, attempts + 1);

        // User pressed Cancel: stop the turn
        if (feedback === null) {
            add_history("Computer's turn was cancelled.");
            cancelled = true;
            break;
        }

        let [plus_count, minus_count] = feedback;

        attempts++;

        add_history("Your feedback: " + format_feedback(plus_count, minus_count));

        if (plus_count === 3) {
            add_history("The computer guessed your number!");
            won = true;
            break;
        }

        // Remove candidates that don't match the feedback
        possible_nums = update_candidates(
            plus_count,
            minus_count,
            guess,
            possible_nums
        );

        // No candidates left means the feedback contradicted itself
        if (possible_nums.length === 0) {
            add_history("No possible numbers remain. Check your feedback.");
            break;
        }

        // Used the last attempt without winning
        if (attempts === MAX_ATTEMPTS) {
            add_history("The computer did not guess your number.");
        }
    }

    // -----------------------------------------------------------------------------

    computer_attempts = attempts;
    computer_won = won;

    return cancelled;
}

// --------------------------------------------------------------------------------------------------

// ---------------------------------- RESULTS DISPLAY AND GAME FLOW ---------------------------------------------------

function display_results() {
    let summary = "Your attempts: " + user_attempts +
                  " | Computer attempts: " + computer_attempts;

    let result = "";

    if (user_won && computer_won) {
        if (user_attempts < computer_attempts) {
            result = "You win!";
        } else if (user_attempts > computer_attempts) {
            result = "Computer wins!";
        } else {
            result = "Game tied!";
        }

    } else if (user_won) {
        result = "You win!";

    } else if (computer_won) {
        result = "Computer wins!";

    } else {
        result = "Game tied. Neither side found the number.";
    }

    document.getElementById("turn-title").textContent = "Game Over";

    document.getElementById("feedback").textContent =
        result + " " + summary;

    document.getElementById("next-turn").disabled = true;
}

// Switches from the user's turn to the computer's turn
function nextTurn() {
    // Don't allow skipping ahead before the user's turn is finished
    if (!user_turn_finished) {
        return;
    }

    document.getElementById("turn-title").textContent = "Computer's Turn";

    document.getElementById("instructions").textContent =
        "Think of a secret 3-digit number and give feedback to the computer.";

    document.getElementById("next-turn").disabled = true;

    let cancelled = play_computer_turn();

    if (cancelled) {
        // The user pressed Cancel during a prompt
        document.getElementById("turn-title").textContent = "Turn Cancelled";
        document.getElementById("feedback").textContent =
            "The computer's turn was cancelled. Press Restart Game to play again.";
    } else {
        // The computer's turn finished normally, so show who won
        display_results();
    }
}

function restartGame() {
    location.reload();
}

// --------------------------------------------------------------------------------------------------

// ---------------------------------- INITIALIZATION ---------------------------------------------------
function main() {
    // Choose the computer's secret number
    secret = select_guess(generate_all_nums());

    document.getElementById("turn-title").textContent = "Your Turn";

    document.getElementById("instructions").textContent =
        "Guess the computer's secret 3-digit number.";

    document.getElementById("attempts").textContent =
        "Attempts remaining: " + MAX_ATTEMPTS;

    document.getElementById("feedback").textContent =
        "+ means correct digit in position and - means correct digit inwrong position.";

    // The computer's turn can't start until the user's turn is over
    document.getElementById("next-turn").disabled = true;
}

// --------------------------------------------------------------------------------------------------

/// ---------------------------------- EVENT LISTENERS ---------------------------------------------------

document.getElementById("submit-guess").onclick = play_user_turn;
document.getElementById("next-turn").onclick = nextTurn;
document.getElementById("restart").onclick = restartGame;

document.getElementById("guess-input").addEventListener("keydown", e => {
    if (e.key === "Enter") {
        play_user_turn();
    }
});

// --------------------------------------------------------------------------------------------------

main();