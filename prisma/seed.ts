import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { Pool } from "pg"

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  const problems = [
    {
      title: "Two Sum",
      slug: "two-sum",
      difficulty: "Easy",
      description: "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have **exactly one solution**, and you may not use the same element twice.\n\nYou can return the answer in any order.",
      starterCode: {
        javascript: `function twoSum(nums, target) {
  // Write your code here
};`,
        python: `def twoSum(nums, target):
  # Write your code here
  pass`,
        php: `function twoSum($nums, $target) {
  // Write your code here
}`,
        c: `/**
 * Note: The returned array must be malloced, assume caller calls free().
 */
int* twoSum(int* nums, int numsSize, int target, int* returnSize) {
    // Write your code here
}`,
        cpp: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // Write your code here
    }
};`
      },
      testCases: [
        { input: "[2,7,11,15], 9", output: "[0,1]" },
        { input: "[3,2,4], 6", output: "[1,2]" },
        { input: "[3,3], 6", output: "[0,1]" }
      ],
      functionName: "twoSum",
      reward: "You earned 50 points and a Gold Badge! 🏆",
      parameterTypes: ["integer[]", "integer"]
    },
    {
      title: "Reverse String",
      slug: "reverse-string",
      difficulty: "Easy",
      description: "Write a function that reverses a string. The input string is given as an array of characters `s`.\n\nYou must do this by modifying the input array in-place with O(1) extra memory.",
      starterCode: {
        javascript: `function reverseString(s) {
  // Write your code here
};`,
        python: `def reverseString(s):
  # Write your code here
  pass`,
        php: `<?php
function reverseString(&$s) {
  // Write your code here
}`,
        c: `void reverseString(char* s, int sSize) {
    // Write your code here
}`,
        cpp: `class Solution {
public:
    void reverseString(vector<char>& s) {
        // Write your code here
    }
};`
      },
      testCases: [
        { input: '["h","e","l","l","o"]', output: '["o","l","l","e","h"]' },
        { input: '["H","a","n","n","a","h"]', output: '["h","a","n","n","a","H"]' }
      ],
      functionName: "reverseString",
      reward: "You earned 30 points! 🌟",
      parameterTypes: ["string[]"]
    }
  ]

  for (const p of problems) {
    await prisma.problem.upsert({
      where: { slug: p.slug },
      update: {},
      create: p,
    })
  }

  console.log("Seeding completed.")
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
