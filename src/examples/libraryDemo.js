const { Library } = require("../class/library");
const { Book } = require("../class/book");
const { Member } = require("../class/member");

const lib = new Library();
// Members
const member1 = new Member(1, "A", "NORMAL");
const member2 = new Member(2, "B", "VIP");

// Books
const book1 = new Book(1, "JavaScript");
const book2 = new Book(2, "Node.js");
const book3 = new Book(3, "A");
const book4 = new Book(4, "B");
// Add data
lib.members.push(member1, member2);
lib.books.push(book1, book2, book3, book4);

// console.log(lib.borrow(1, 1));

// borrow overlimit role normal
console.log(lib.borrow(1, 1));
console.log(lib.borrow(2, 2));
// console.log(lib.borrow(1, 3));
// console.log(lib.borrow(1, 4));

// borrow ซ้ำ
// console.log(lib.borrow(2,1));
// console.log(lib.returnBook(2, 1));


// คืนช้า
lib.loans[0].dueDate = new Date("2026-12-20");
console.log(lib.returnBook(1, 2, new Date("2026-12-23")));
