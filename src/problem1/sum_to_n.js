// Solution 1: Using a for loop
// Iterate from 1 to n, summing all numbers
var sum_to_n_a = function(n) {
    let sum = 0;
    for (let i = 1; i <= n; i++) {
        sum += i;
    }
    return sum;
};

// Solution 2: Using the mathematical formula
// Sum of 1..n = n * (n + 1) / 2
var sum_to_n_b = function(n) {
    return (n * (n + 1)) / 2;
};

// Solution 3: Using recursion
// sum_to_n(n) = n + sum_to_n(n - 1)
var sum_to_n_c = function(n) {
    if (n <= 0) return 0;
    return n + sum_to_n_c(n - 1);
};

console.log(sum_to_n_a(5));
console.log(sum_to_n_b(5));
console.log(sum_to_n_c(5));