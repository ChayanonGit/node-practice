const { error } = require("node:console");

class Wallet {
  #balance;
  #name;
  #history;
  constructor(name) {
    this.#name = name;
    this.#balance = 0;
    this.#history = [];
  }

  get balance() {
    return this.#balance;
  }

  get name() {
    return this.#name;
  }

  deposit(amount) {
    if (amount > 0) {
      this.#balance += amount;
      this.#history.push({
        type: "DEPOSIT",
        amount: amount,
        time: new Date(),
      });
    } else {
      throw new Error("Invalid amount");
    }
  }

  withdraw(amount) {
    // const data = this.#history.amount;
    let total = 0;
    for (const datas of this.#history) {
      if (
        datas.type === "WITHDRAW" &&
        datas.time.toDateString() === new Date().toDateString()
      ) {
        total += datas.amount;
      }
    }
    if (total + amount > 20000) {
      throw new Error("Withdraw more than limit 20k");
    }
    if (amount > this.#balance || amount <= 0) {
      throw new Error("Not Enough Money");
    } else {
      this.#balance -= amount;
      this.#history.push({
        type: "WITHDRAW",
        amount: amount,
        time: new Date(),
      });
    }
  }

  getHistory() {
    let data = [];
    for (const datas of this.#history) {
      data.push({
        type: datas.type,
        amount: datas.amount,
        time: new Date(datas.time),
      });
    }
    return data;
  }
}

// const account1 = new Wallet("A");
// console.log(account1.name);
// account1.deposit(300000);
// account1.withdraw(25000);
// console.log(account1.balance);
// console.log(account1.getHistory());

module.exports = { Wallet };
