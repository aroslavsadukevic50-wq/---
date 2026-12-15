class Library {
  // 5.3. Пустые данные по умолчанию
  constructor() {
    this.books = [];
    this.users = [];
    this.loans = [];
    this.currentUser = null;
  }

  // 5.3 и 5.4. Загрузка данных (из localStorage или seed.json)
  async load() {
    // 5.4. Сначала проверяем localStorage
    const saved = localStorage.getItem("library");
    if (saved) {
      try {
        const data = JSON.parse(saved);
        this.books = data.books || [];
        this.users = data.users || [];
        this.loans = data.loans || [];
        if (data.currentUserId) {
          this.currentUser = this.users.find(u => u.id === data.currentUserId) || null;
        }
        console.log("Данные загружены из localStorage");
        return;
      } catch (e) {
        console.warn("Ошибка чтения localStorage, загружаем seed.json", e);
      }
    }

    // Если в localStorage пусто — читаем seed.json
    const res = await fetch("seed.json");
    if (!res.ok) throw new Error(`Ошибка HTTP: ${res.status}`);
    const data = await res.json();
    this.books = data.books;
    this.users = data.users;
    this.loans = data.loans;
    this.currentUser = null;
    console.log("Данные загружены из seed.json");
  }

  // 5.4. Сохранение в localStorage
  save() {
    const data = {
      books: this.books,
      users: this.users,
      loans: this.loans,
      currentUserId: this.currentUser ? this.currentUser.id : null
    };
    localStorage.setItem("library", JSON.stringify(data));
  }

  find({ query = "", genre = "", sortKey = "", sortDir = 1 } = {}) {
    let result = [...this.books];
    if (query) {
      const q = query.toLowerCase();
      result = result.filter(b =>
        b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
      );
    }
    if (genre) result = result.filter(b => b.genre === genre);
    if (sortKey) {
      result.sort((a, b) => {
        const va = a[sortKey], vb = b[sortKey];
        const cmp = (typeof va === "number" && typeof vb === "number")
          ? va - vb : String(va).localeCompare(String(vb), "ru");
        return cmp * sortDir;
      });
    }
    return result;
  }

  takeBook(bookId) {
    if (!this.currentUser) throw new Error("Войдите, чтобы взять книгу");
    const book = this.books.find(b => b.id === bookId);
    if (!book) throw new Error("Книга не найдена");
    if (!book.available) throw new Error("Книга уже выдана");

    const maxId = this.loans.length ? Math.max(...this.loans.map(l => l.id)) : 0;
    const loan = {
      id: maxId + 1, userId: this.currentUser.id, bookId,
      takenAt: new Date().toISOString().slice(0, 10),
      returnedAt: null, rating: null
    };
    this.loans.push(loan);
    book.available = false;
    this.save(); // 5.4
    return loan;
  }

  getActiveLoans(userId) {
    return this.loans.filter(l => l.userId === userId && l.returnedAt === null);
  }

  login(login, password) {
    const user = this.users.find(u => u.login === login && u.password === password);
    if (!user) throw new Error("Неверный логин или пароль");
    this.currentUser = user;
    this.save(); 
  }

  logout() {
    this.currentUser = null;
    this.save(); 
  }

  addBook(data) {
    if (data.title.length < 2) throw new Error("Название от 2 символов");
    if (!data.author) throw new Error("Автор не пустой");
    const year = Number(data.year);
    if (!Number.isInteger(year) || year < 1450 || year > 2026) {
      throw new Error("Год от 1450 до 2026");
    }
    const genres = ["Роман", "Фантастика", "Повесть"];
    if (!genres.includes(data.genre)) throw new Error("Недопустимый жанр");

    const maxId = this.books.length ? Math.max(...this.books.map(b => b.id)) : 0;
    const newBook = {
      id: maxId + 1,
      title: data.title,
      author: data.author,
      year: year,
      genre: data.genre,
      available: data.available === "on",
      rating: null
    };
    this.books.push(newBook);
    this.save(); // 5.4
    return newBook;
  }

  getHistory(userId) {
    return this.loans.filter(l => l.userId === userId && l.returnedAt !== null);
  }

  returnBook(loanId) {
    const loan = this.loans.find(l => l.id === loanId);
    if (!loan) throw new Error("Выдача не найдена");
    if (loan.returnedAt) throw new Error("Книга уже возвращена");
    loan.returnedAt = new Date().toISOString().slice(0, 10);
    const book = this.books.find(b => b.id === loan.bookId);
    if (book) book.available = true;
    this.save(); // 5.4
  }

  rateLoan(loanId, rating) {
    const loan = this.loans.find(l => l.id === loanId);
    if (!loan) throw new Error("Выдача не найдена");
    loan.rating = Number(rating);
    this.save(); // 5.4
  }
}