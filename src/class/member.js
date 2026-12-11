const {Library} = require('./library');
const {Book} = require('./book');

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


const lib = new Library();
// Members
const member1 = new Member(1, "A", "NORMAL");
const member2 = new Member(2, "B", "VIP");

// Books
const book1 = new Book(1, "JavaScript");
const book2 = new Book(2, "Node.js");

// Add data
lib.members.push(member1, member2);
lib.books.push(book1, book2);

console.log(lib.borrow(1, 1));
console.log(lib.borrow(2, 1));

console.log(lib.returnBook(1, 1));

module.exports =  {Member};