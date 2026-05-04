require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Problem = require('../models/Problem');

const problems = [
  {
    title: 'Sum of Array Elements',
    description: `Given an array of N integers, calculate and print their sum.

Input Format:
  Line 1: N (number of elements, 1 <= N <= 1000)
  Line 2: N space-separated integers (-10^6 <= each <= 10^6)

Output Format:
  Print a single integer — the sum of all elements.

Example:
  Input:
    5
    1 2 3 4 5
  Output:
    15

Constraints:
  - 1 <= N <= 1000
  - -10^6 <= arr[i] <= 10^6`,
    difficulty: 'easy',
    input: '5\n1 2 3 4 5',
    expectedOutput: '15',
    testCases: [
      { input: '5\n1 2 3 4 5', expectedOutput: '15' },
      { input: '3\n10 20 30', expectedOutput: '60' },
    ],
    starterCode: {
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, terminal: false });
const lines = [];
rl.on('line', (line) => lines.push(line.trim()));
rl.on('close', () => {
  const n = parseInt(lines[0]);
  const nums = lines[1].split(' ').map(Number);
  // Write your solution here
  let sum = 0;
  for (let i = 0; i < n; i++) sum += nums[i];
  console.log(sum);
});`,
      python: `import sys
data = sys.stdin.read().split()
n = int(data[0])
nums = list(map(int, data[1:n+1]))
# Write your solution here
print(sum(nums))`,
      cpp: `#include <iostream>
using namespace std;
int main() {
    int n;
    cin >> n;
    long long sum = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        sum += x;
    }
    cout << sum << endl;
    return 0;
}`,
    },
  },
  {
    title: 'FizzBuzz',
    description: `Print numbers from 1 to N with the following rules:
  - If divisible by 3, print "Fizz"
  - If divisible by 5, print "Buzz"
  - If divisible by both 3 and 5, print "FizzBuzz"
  - Otherwise, print the number

Input Format:
  A single integer N (1 <= N <= 100)

Output Format:
  N lines, one per number following the rules above.

Example:
  Input:
    15
  Output:
    1
    2
    Fizz
    4
    Buzz
    Fizz
    7
    8
    Fizz
    Buzz
    11
    Fizz
    13
    14
    FizzBuzz`,
    difficulty: 'easy',
    input: '15',
    expectedOutput:
      '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz',
    testCases: [
      {
        input: '15',
        expectedOutput:
          '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz',
      },
    ],
    starterCode: {
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on('line', (line) => {
  const n = parseInt(line.trim());
  // Write your solution here
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) console.log('FizzBuzz');
    else if (i % 3 === 0) console.log('Fizz');
    else if (i % 5 === 0) console.log('Buzz');
    else console.log(i);
  }
});`,
      python: `n = int(input())
# Write your solution here
for i in range(1, n + 1):
    if i % 15 == 0:
        print("FizzBuzz")
    elif i % 3 == 0:
        print("Fizz")
    elif i % 5 == 0:
        print("Buzz")
    else:
        print(i)`,
      cpp: `#include <iostream>
#include <string>
using namespace std;
int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; i++) {
        if (i % 15 == 0) cout << "FizzBuzz" << endl;
        else if (i % 3 == 0) cout << "Fizz" << endl;
        else if (i % 5 == 0) cout << "Buzz" << endl;
        else cout << i << endl;
    }
    return 0;
}`,
    },
  },
  {
    title: 'Reverse a String',
    description: `Given a string, print it in reverse order.

Input Format:
  A single line containing a string (no spaces, length <= 1000).

Output Format:
  Print the reversed string on a single line.

Example:
  Input:
    hello
  Output:
    olleh

Example 2:
  Input:
    racecar
  Output:
    racecar`,
    difficulty: 'easy',
    input: 'hello',
    expectedOutput: 'olleh',
    testCases: [
      { input: 'hello', expectedOutput: 'olleh' },
      { input: 'racecar', expectedOutput: 'racecar' },
    ],
    starterCode: {
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on('line', (line) => {
  const s = line.trim();
  // Write your solution here
  console.log(s.split('').reverse().join(''));
});`,
      python: `s = input().strip()
# Write your solution here
print(s[::-1])`,
      cpp: `#include <iostream>
#include <algorithm>
#include <string>
using namespace std;
int main() {
    string s;
    cin >> s;
    reverse(s.begin(), s.end());
    cout << s << endl;
    return 0;
}`,
    },
  },
  {
    title: 'Count Vowels',
    description: `Given a string, count the number of vowels (a, e, i, o, u) in it.
Treat both uppercase and lowercase as vowels.

Input Format:
  A single line containing a string (length <= 1000).

Output Format:
  Print a single integer — the count of vowels.

Example:
  Input:
    Hello World
  Output:
    3

Example 2:
  Input:
    aeiou
  Output:
    5`,
    difficulty: 'easy',
    input: 'Hello World',
    expectedOutput: '3',
    testCases: [
      { input: 'Hello World', expectedOutput: '3' },
      { input: 'aeiou', expectedOutput: '5' },
    ],
    starterCode: {
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on('line', (line) => {
  const s = line.trim().toLowerCase();
  // Write your solution here
  const vowels = new Set(['a', 'e', 'i', 'o', 'u']);
  let count = 0;
  for (const ch of s) if (vowels.has(ch)) count++;
  console.log(count);
});`,
      python: `s = input().strip().lower()
# Write your solution here
vowels = set('aeiou')
print(sum(1 for c in s if c in vowels))`,
      cpp: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;
int main() {
    string s;
    getline(cin, s);
    string vowels = "aeiouAEIOU";
    int count = 0;
    for (char c : s)
        if (vowels.find(c) != string::npos) count++;
    cout << count << endl;
    return 0;
}`,
    },
  },
  {
    title: 'Find Maximum Element',
    description: `Given an array of N integers, find and print the maximum element.

Input Format:
  Line 1: N (number of elements, 1 <= N <= 1000)
  Line 2: N space-separated integers

Output Format:
  Print the maximum element.

Example:
  Input:
    5
    3 7 1 9 4
  Output:
    9

Constraints:
  - 1 <= N <= 1000
  - -10^9 <= arr[i] <= 10^9`,
    difficulty: 'easy',
    input: '5\n3 7 1 9 4',
    expectedOutput: '9',
    testCases: [
      { input: '5\n3 7 1 9 4', expectedOutput: '9' },
      { input: '4\n-5 -1 -3 -2', expectedOutput: '-1' },
    ],
    starterCode: {
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, terminal: false });
const lines = [];
rl.on('line', (line) => lines.push(line.trim()));
rl.on('close', () => {
  const n = parseInt(lines[0]);
  const nums = lines[1].split(' ').map(Number);
  // Write your solution here
  console.log(Math.max(...nums));
});`,
      python: `import sys
data = sys.stdin.read().split()
n = int(data[0])
nums = list(map(int, data[1:n+1]))
# Write your solution here
print(max(nums))`,
      cpp: `#include <iostream>
#include <climits>
using namespace std;
int main() {
    int n;
    cin >> n;
    long long maxVal = LLONG_MIN;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        if (x > maxVal) maxVal = x;
    }
    cout << maxVal << endl;
    return 0;
}`,
    },
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await Problem.deleteMany({});
    console.log('Cleared existing problems');

    const inserted = await Problem.insertMany(problems);
    console.log(`Seeded ${inserted.length} problems successfully`);

    await mongoose.disconnect();
    console.log('Done. Disconnected from MongoDB.');
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
}

seed();
