const { Member } = require("../class/member");
const { Library } = require("../class/library");
const { Book } = require("../class/book");
const test = require("node:test");
const assert = require("node:assert");

function createLibrary() {
  const library = new Library();

  library.members.push(new Member(1, "A", "NORMAL"), new Member(2, "B", "VIP"));

  library.books.push(
    new Book(1, "JavaScript"),
    new Book(2, "Node.js"),
    new Book(3, "Express"),
    new Book(4, "Express"),
  );

  return library;
}

test("Test ยืมเกินสิทธิ์ ", () => {
  const lib = createLibrary();
  lib.borrow(1, 2);
  lib.borrow(1, 3);
  lib.borrow(1, 1);
  const result = lib.borrow(1, 4);
  assert.strictEqual(result.message, "overLimit");
  assert.strictEqual(result.limit, "3/3");
});
test("Test ยืมหนังสือไม่ว่าง ", () => {
  const lib = createLibrary();
  lib.borrow(1,1)
  const result = lib.borrow(2, 1);
  console.log("RESULT : "  , result);
  assert.strictEqual(result, "Book not avaliable");
});
test("NORMAL member return book on time", () => {
  const lib = createLibrary();
  lib.borrow(1,1)
  const result = lib.borrow(2, 1);
  console.log("RESULT : "  , result);
  assert.strictEqual(result, "Book not avaliable");
});
