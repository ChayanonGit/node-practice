class Loan {
  constructor(bookId, memberId, borrowDate, dueDate) {
    this.bookId = bookId;
    this.memberId = memberId;
    this.borrowDate = borrowDate;
    this.dueDate = dueDate;
    this.returnDate = null;
  }

  returnBook(returnDate) {
    this.returnDate = returnDate;
    return this.returnDate;
  }
}

module.exports =  {Loan};