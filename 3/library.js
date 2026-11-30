// library.js
class Library {
  constructor({ books, users, loans }) {
    this.books = books;
    this.users = users;
    this.loans = loans;
    this.currentUser = null;
  }

  // 3.3. Метод find (поиск, фильтр, сортировка)
  find({ query = "", genre = "", sortKey = "", sortDir = 1 } = {}) {
    let result = [...this.books]; // Копия массива!

    // Поиск по названию и автору без учета регистра
    if (query) {
      const q = query.toLowerCase();
      result = result.filter(b =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q)
      );
    }

    // Фильтр по жанру
    if (genre) {
      result = result.filter(b => b.genre === genre);
    }

    // Сортировка
    if (sortKey) {
      result.sort((a, b) => {
        const va = a[sortKey], vb = b[sortKey];
        const cmp = (typeof va === "number" && typeof vb === "number")
          ? va - vb
          : String(va).localeCompare(String(vb), "ru");
        return cmp * sortDir;
      });
    }

    return result;
  }

  // 3.5. Выдача книги
  takeBook(bookId) {
    if (!this.currentUser) throw new Error("Войдите, чтобы взять книгу");
    
    const book = this.books.find(b => b.id === bookId);
    if (!book) throw new Error("Книга не найдена");
    if (!book.available) throw new Error("Книга уже выдана");

    const maxId = this.loans.length ? Math.max(...this.loans.map(l => l.id)) : 0;
    const loan = {
      id: maxId + 1,
      userId: this.currentUser.id,
      bookId,
      takenAt: new Date().toISOString().slice(0, 10),
      returnedAt: null,
      rating: null
    };
    
    this.loans.push(loan);
    book.available = false;
    return loan;
  }

  getActiveLoans(userId) {
    return this.loans.filter(l => l.userId === userId && l.returnedAt === null);
  }
}