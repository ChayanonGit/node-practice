const { Wallet } = require("../class/wallet");
const test = require("node:test");
const assert = require("node:assert");

test("Test Wallet Balance ", () => {
  const accountTest = new Wallet("john");

  assert.strictEqual(accountTest.balance, 0);
});

test("Test deposit =  New balance", () => {
  const accountTest = new Wallet("Test2");
  const dep = 500;
  accountTest.deposit(dep);

  assert.strictEqual(accountTest.balance, dep);
});

test("Test withdraw ", () => {
  const accountTest = new Wallet("Test3");
  const wth = 300;
  const dep = 1000;
  const result = dep - wth;
  accountTest.deposit(dep);
  accountTest.withdraw(wth);
  assert.strictEqual(accountTest.balance, result);
});

test("Test withdraw > balance ", () => {
  const accountTest = new Wallet("Test 4");
  const wth = 500;
  const dep = 300;
  accountTest.deposit(dep);
  assert.throws(() => {
    accountTest.withdraw(wth);
  })
});

test("Test withdraw -100 ", () => {
  const accountTest = new Wallet("Test 4");
  const wth = -100;
  const dep = 300;
  accountTest.deposit(dep);
  assert.throws(() => {
    accountTest.withdraw(wth);
  })
});
test("Test deposit 0 ", () => {
  const accountTest = new Wallet("Test 4");
  const dep = 0;
  assert.throws(() => {
    accountTest.deposit(dep);
  })
});
test("Test deposit -100 ", () => {
  const accountTest = new Wallet("Test 4");
  const dep = -100;
  assert.throws(() => {
    accountTest.deposit(dep);
  })
});
test("Test withdraw 0 ", () => {
  const accountTest = new Wallet("Test 4");
  const wth = 0;
  const dep = 300;
  accountTest.deposit(dep);
  assert.throws(() => {
    accountTest.withdraw(wth);
  })
});
test("Test withdraw more than limit ", () => {
  const accountTest = new Wallet("Test 5");
  const wth = 25000;
  const dep = 30000;
  accountTest.deposit(dep);
  assert.throws(() => {
    accountTest.withdraw(wth);
  })
});
