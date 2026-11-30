// app.js
const library = new Library({ books, users, loans });
// library.currentUser = users[0]; // УБРАНО! В 4.3 пользователь должен войти сам.

const state = { query: "", genre: "", sortKey: "", sortDir: 1 };

function refresh() {
  renderCatalog(library.find(state));
  renderMyBooks();
  renderAuth();
  renderHistory(); // Добавляем вызов истории!
}

//  РЕНДЕР КАТАЛОГА
function renderCatalog(list) {
  const tbody = document.querySelector("#books tbody");
  tbody.replaceChildren();
  
  list.forEach(book => {
    const tr = document.createElement("tr");
    tr.className = "book";
    tr.dataset.id = book.id;
    tr.dataset.genre = book.genre;
    tr.dataset.available = book.available;

    [["title", book.title], ["author", book.author], ["year", book.year], 
     ["genre", book.genre], ["rating", book.rating ?? ""]].forEach(([cls, val]) => {
      const td = document.createElement("td");
      td.className = cls;
      td.textContent = val;
      tr.appendChild(td);
    });

    const tdAction = document.createElement("td");
    const btn = document.createElement("button");
    btn.className = "take";
    btn.type = "button";
    btn.textContent = book.available ? "Взять" : "Выдана";
    btn.disabled = !book.available;
    btn.addEventListener("click", () => take(book.id));
    tdAction.appendChild(btn);
    tr.appendChild(tdAction);
    tbody.appendChild(tr);
  });
}

//  4.2. ДЕЛЕГИРОВАНИЕ (Сортировка) 
// Вместо цикла по всем th, вешаем один обработчик на thead
const thead = document.querySelector("#books thead");
if (thead) {
  thead.addEventListener("click", (e) => {
    // Ищем ближайший th с data-sort (даже если кликнули по тексту внутри него)
    const th = e.target.closest("th[data-sort]");
    if (!th) return; // Если кликнули не по заголовку, ничего не делаем

    const key = th.dataset.sort;
    if (state.sortKey === key) {
      state.sortDir *= -1; // Меняем порядок, если клик повторный
    } else {
      state.sortKey = key;
      state.sortDir = 1;
    }
    refresh();
  });
}

// 4.3. ВХОД И ВЫХОД 
function renderAuth() {
  const auth = document.querySelector("#auth");
  if (!auth) return; 
  
  auth.replaceChildren();

  if (library.currentUser) {
    const text = document.createTextNode(`Здравствуйте, ${library.currentUser.name}! `);
    auth.appendChild(text);

    const btn = document.createElement("button");
    btn.textContent = "Выйти";
    btn.addEventListener("click", () => {
      library.logout();
      refresh();
    });
    auth.appendChild(btn);
    document.querySelector("#login").classList.add("hidden");
  } else {
    const text = document.createTextNode("Гость. ");
    auth.appendChild(text);

    const btn = document.querySelector("#login-btn");
    if (btn) {
      auth.appendChild(btn); // Вставляем кнопку только если она есть
    } else {
      // Если кнопки нет, создаем её на лету
      const newBtn = document.createElement("button");
      newBtn.id = "login-btn";
      newBtn.textContent = "Войти";
      newBtn.addEventListener("click", () => {
        const loginSec = document.getElementById("login");
        loginSec.classList.toggle("hidden");
        newBtn.textContent = loginSec.classList.contains("hidden") ? "Войти" : "Закрыть";
      });
      auth.appendChild(newBtn);
    }
  }
}
// Обработчик формы входа
document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault(); // Отменяем перезагрузку страницы
  const form = e.target;
  const loginVal = form.elements.login.value;
  const passVal = form.elements.password.value;
  const errorEl = document.getElementById("login-error");

  try {
    library.login(loginVal, passVal);
    errorEl.textContent = ""; // Очищаем ошибку
    form.reset(); // Очищаем поля формы
    refresh(); // Перерисовываем страницу (пользователь вошел)
  } catch (error) {
    errorEl.textContent = error.message; // Показываем ошибку в #login-error
  }
});

// 4.4. ДОБАВЛЕНИЕ КНИГИ 
document.getElementById("add-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  const errorEl = document.getElementById("add-error");
  
  // Собираем данные из формы через FormData
  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());

  try {
    library.addBook(data);
    errorEl.textContent = ""; // Успех
    form.reset(); // Очищаем форму
    refresh(); // Перерисовываем каталог
  } catch (error) {
    errorEl.textContent = error.message; // Показываем ошибку в #add-error
  }
});

// ОСТАЛЬНЫЕ ФУНКЦИИ 
function take(bookId) {
  try {
    library.takeBook(bookId);
    refresh();
  } catch (e) {
    alert(e.message);
  }
}

function renderMyBooks() {
  const ul = document.querySelector("#my-list");
  ul.replaceChildren();
  if (!library.currentUser) return;
  
  library.getActiveLoans(library.currentUser.id).forEach(loan => {
    const book = library.books.find(b => b.id === loan.bookId);
    const li = document.createElement("li");
    
    // Текст книги
    const text = document.createElement("span");
    text.textContent = `${book.title} — взята ${loan.takenAt} `;
    li.appendChild(text);

    // Кнопка "Вернуть"
    const btn = document.createElement("button");
    btn.textContent = "Вернуть";
    btn.addEventListener("click", () => {
      try {
        library.returnBook(loan.id);
        refresh(); // Обновляем всё
      } catch (e) {
        alert(e.message);
      }
    });
    li.appendChild(btn);
    
    ul.appendChild(li);
  });
}

// Поиск и фильтры
const searchForm = document.getElementById("search-form");
searchForm.elements.q.addEventListener("input", e => { state.query = e.target.value; refresh(); });
searchForm.elements.genre.addEventListener("change", e => { state.genre = e.target.value; refresh(); });
searchForm.addEventListener("submit", e => e.preventDefault());

// Стартовая отрисовка
// 4.5. Отрисовка Истории 
function renderHistory() {
  let historyContainer = document.querySelector("#history-container");
  if (!historyContainer) {
    historyContainer = document.createElement("section");
    historyContainer.id = "history-container";
    const h2 = document.createElement("h2");
    h2.textContent = "История";
    historyContainer.appendChild(h2);
    
    const ul = document.createElement("ul");
    ul.id = "history-list";
    historyContainer.appendChild(ul);
    
    document.querySelector("#my").after(historyContainer);
  }

  const ul = document.querySelector("#history-list");
  ul.replaceChildren();
  if (!library.currentUser) return;

  library.getHistory(library.currentUser.id).forEach(loan => {
    const book = library.books.find(b => b.id === loan.bookId);
    const li = document.createElement("li");
    
    let ratingStr = loan.rating ? ` — Оценка: ${"★".repeat(loan.rating)}` : " — Без оценки";
    li.textContent = `${book.title} (возвращена ${loan.returnedAt})${ratingStr} `;

    if (!loan.rating) {
      const select = document.createElement("select");
      select.innerHTML = `<option value="">Оценить...</option>
                          <option value="1">1</option>
                          <option value="2">2</option>
                          <option value="3">3</option>
                          <option value="4">4</option>
                          <option value="5">5</option>`;
      
      select.addEventListener("change", (e) => {
        try {
          library.rateLoan(loan.id, e.target.value);
          refresh();
        } catch (err) {
          alert(err.message);
        }
      });
      li.appendChild(select);
    }
    
    ul.appendChild(li);
  });
}

// Стартовая отрисовка
refresh();