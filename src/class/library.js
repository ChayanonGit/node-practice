const { FineCalculator } = require("./fine");
const { Loan } = require("./loan");

class Library {
  constructor() {
    this.members = [];
    this.books = [];
    this.loans = [];
  }

  borrow(memberId, bookId) {
    let count = 0;
    let memberFound = false;
    let bookFound = false;
    for (const member of this.members) {
      if (memberId === member.memberId) {
        memberFound = true;
        //check limit
        for (const loan of this.loans) {
          if (loan.returnDate === null && loan.memberId === member.memberId) {
            count++;
          }
        }
        let result = member.getBorrowLimit();
        if (count >= result) {
          return {
            message: "overLimit",
            limit: count + "/" + result,
          };
        }
      }
    }
    //check member
    if (memberFound === false) {
      return {
        message: "Member Not Found",
      };
    }

    // check isAvailable of books
    for (const book of this.books) {
      if (bookId === book.bookId) {
        bookFound = true;
        let result = book.borrow(bookId);
        if (result.status === false) {
          return result.message;
        }
      }
    }

    if (bookFound === false) {
      return {
        message: "Book Not found",
      };
    }

    //create borrow request
    const borrowDate = new Date();
    const dueDate = new Date(borrowDate);
    dueDate.setDate(dueDate.getDate() + 7);
    const loanData = new Loan(bookId, memberId, borrowDate, dueDate);
    this.loans.push(loanData);

    return {
      message: "Loan has Created",
      data: loanData,
    };
  }

  //return book
  returnBook(memberId, bookId, returnDate) {
    if (!returnDate) {
      returnDate = new Date();
    }
    let foundMember = null;
    let foundBook = null;
    let foundLoan = null;

    for (const member of this.members) {
      if (memberId === member.memberId) {
        foundMember = member;
      }
    }
    //check member
    if (foundMember === null) {
      return {
        message: "Member Not Found",
      };
    }
    //check book
    for (const book of this.books) {
      if (bookId === book.bookId) {
        foundBook = book;
      }
    }
    if (foundBook === null) {
      return {
        message: "Book Not found",
      };
    }

    for (const loan of this.loans) {
      if (
        loan.returnDate === null &&
        loan.memberId === memberId &&
        loan.bookId === bookId
      ) {
        foundLoan = loan;
      }
    }

    if (foundLoan === null) {
      return {
        message: "Loan Not found",
      };
    }
    //return book
    foundBook.returnBook(foundLoan.bookId);
    foundLoan.returnBook(returnDate);

    // FineCalculator
    const fine = new FineCalculator(foundLoan, foundMember);
    const fineResult = fine.calculateFine();
    return {
      message: "Book Returned",
      fine: fineResult,
    };
  }
}

module.exports = { Library };
