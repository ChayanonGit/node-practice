class Member {
  constructor(memberId, name, memberType) {
    this.memberId = memberId;
    this.name = name;
    this.memberType = memberType;
  }

  getBorrowLimit() {
    if (this.memberType === "NORMAL") {
      return 3;
    } else {
      return 10;
    }
  }
}

module.exports = { Member };
