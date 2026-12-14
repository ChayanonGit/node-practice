class FineCalculator {
  constructor(loan, member) {
    this.member = member;
    this.loan = loan;
  }
  calculateFine() {
    let fee = 10;
    let vipLimit = 3;
    const sum = Math.ceil(
      (this.loan.returnDate.getTime() - this.loan.dueDate.getTime()) / 86400000,
    );

    if (sum > 0) {
      if (this.member.memberType === "VIP") {
        if (sum <= 3) {
          return {
            message: "ไม่เสียค่าปรับ",
          };
        } else {
          let fine = (sum - vipLimit) * fee;
          return {
            message: "ค่าปรับ",
            total: fine,
          };
        }
      } else {
        let fine = sum * fee;
        return {
          message: "ค่าปรับ",
          day: sum,
          total: fine,
        };
      }
    } else {
      return {
        message: "ไม่เสียค่าปรับ",
      };
    }
  }
}

module.exports = {FineCalculator};
