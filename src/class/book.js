class Book {
  constructor(bookId, title) {
    this.bookId = bookId;
    this.title = title;
    this.isAvailable = true;
  }
  borrow(bookId) {
    if (this.bookId === bookId) {
      if (this.isAvailable === false) {
        return {
          message: "Book not avaliable",
          status: false,
        };
      } else {
        this.isAvailable = false;
        return {
          message: "This book is avaliable",
          status: true,
        };
      }
    }
  }
  
  returnBook(bookId) {
    if (this.bookId === bookId) {
      this.isAvailable = true;
    }
  }
}

module.exports = { Book };
