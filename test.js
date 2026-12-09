
const MAX_ATTEMPTS = 7;

function generate_all_nums() {
    let nums = [];

    for (let a = 1; a < 10; a++) {
        for (let b = 1; b < 10; b++) {
            for (let c = 1; c < 10; c++) {
                if (a !== b && a !== c && b !== c) {
                    nums.push([a, b, c]);
                }
            }
        }
    }

    return nums;
}

function select_guess(nums) {
    return nums[Math.floor(Math.random() * nums.length)];
}

function give_feedback(guess, secret) {
    let plus_count = 0;
    let minus_count = 0;

    for (let i = 0; i < guess.length; i++) {
        if (guess[i] === secret[i]) {
            plus_count++;
        } else if (secret.includes(guess[i])) {
            minus_count++;
        }
    }

    return [plus_count, minus_count];
}

function update_candidates(plus_count, minus_count, guess, possible_nums) {
    return possible_nums.filter(num => {
        let feedback = give_feedback(guess, num);

        return feedback[0] === plus_count &&
               feedback[1] === minus_count;
    });
}

function parse_feedback(feedback) {
    feedback = feedback.trim();

    if (feedback === "0") {
        return [0, 0];
    }

    if (!feedback || feedback.length > 3 ||
        ![...feedback].every(ch => ch === "+" || ch === "-")) {
        return null;
    }

    let plus_count = [...feedback].filter(ch => ch === "+").length;
    let minus_count = [...feedback].filter(ch => ch === "-").length;

    if (plus_count === 2 && minus_count === 1) {
        return null;
    }

    return [plus_count, minus_count];
}

function format_num(digits) {
    return digits.join("");
}

function get_user_guess() {
    while (true) {
        let user_input = prompt("\nEnter guess:").trim();

        if (
            user_input.length === 3 &&
            /^[1-9]{3}$/.test(user_input) &&
            new Set(user_input).size === 3
        ) {
            return [...user_input].map(Number);
        }

        console.log("Invalid guess. Enter 3 different digits from 1 to 9.");
    }
}

function get_user_feedback() {
    while (true) {
        let feedback = prompt("Enter feedback:");
        let parsed = parse_feedback(feedback);

        if (parsed !== null) {
            return parsed;
        }

        console.log("Invalid feedback. Use + and - (e.g. +, +-, ---) or 0 for no matches.");
    }
}

function play_user_turn() {
    let attempts = 0;
    let won = false;

    let secret = select_guess(generate_all_nums());

    while (attempts < MAX_ATTEMPTS) {
        let user_guess = get_user_guess();

        let [plus_count, minus_count] = give_feedback(user_guess, secret);

        attempts++;

        console.log("Computer's feedback:");
        console.log("Digits in right place: " + plus_count);
        console.log("Digits in number but wrong position: " + minus_count);

        if (plus_count === 3) {
            console.log("You win!");
            won = true;
            break;
        }
    }

    if (!won && attempts === MAX_ATTEMPTS) {
        console.log("You did not guess the computer's secret number.");
        console.log("The secret number was " + format_num(secret));
    }

    return [attempts, won];
}

function play_computer_turn() {
    let attempts = 0;
    let won = false;

    let possible_nums = generate_all_nums();

    while (attempts < MAX_ATTEMPTS) {
        let guess = select_guess(possible_nums);

        console.log("Computer's guess: " + format_num(guess));

        let [plus_count, minus_count] = get_user_feedback();

        attempts++;

        if (plus_count === 3) {
            console.log("The computer guessed your number!");
            won = true;
            break;
        }

        possible_nums = update_candidates(
            plus_count,
            minus_count,
            guess,
            possible_nums
        );

        if (possible_nums.length === 0) {
            console.log("No possible numbers remain. Please check your feedback.");
            break;
        }
    }

    if (!won && attempts === MAX_ATTEMPTS && possible_nums.length > 0) {
        console.log("The computer did not guess your number.");
    }

    return [attempts, won];
}

function display_results(user_attempts, user_won, computer_attempts, computer_won) {
    let summary = "User attempts: " + user_attempts +
                  "   Computer attempts: " + computer_attempts;

    if (user_won && computer_won) {
        if (user_attempts < computer_attempts) {
            console.log("You win! " + summary);
        } else if (user_attempts > computer_attempts) {
            console.log("Computer wins! " + summary);
        } else {
            console.log("Game tied. " + summary);
        }
    } else if (user_won) {
        console.log("You win! " + summary);
    } else if (computer_won) {
        console.log("Computer wins! " + summary);
    } else {
        console.log("Game tied. Neither side found the number. " + summary);
    }
}

function main() {
    console.log("User's turn");

    let [user_attempts, user_won] = play_user_turn();

    console.log("Computer's turn");

    let [computer_attempts, computer_won] = play_computer_turn();

    display_results(
        user_attempts,
        user_won,
        computer_attempts,
        computer_won
    );
}

main();