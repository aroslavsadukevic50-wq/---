const library = new Library();
const state = { query: "", genre: "", sortKey: "", sortDir: 1 };

// 5.1. События документа и окна 
window.addEventListener("resize", () => {
  console.log("Ширина окна:", window.innerWidth);
});

let originalTitle = document.title;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    document.title = "Вернись";
  } else {
    document.title = originalTitle;
  }
});

// 5.3. Асинхронная инициализация 
async function init() {
  try {
    await library.load(); 
    refresh();            
  } catch (e) {
    console.error("Не удалось загрузить данные:", e);
    alert("Не удалось загрузить данные: " + e.message);
  }
}

function refresh() {
  renderCatalog(library.find(state));
  renderMyBooks();
  renderAuth();
  renderHistory();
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
const thead = document.querySelector("#books thead");
if (thead) {
  thead.addEventListener("click", (e) => {
    const th = e.target.closest("th[data-sort]");
    if (!th) return;

    const key = th.dataset.sort;
    if (state.sortKey === key) {
      state.sortDir *= -1;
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
      auth.appendChild(btn);
    } else {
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

document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  const loginVal = form.elements.login.value;
  const passVal = form.elements.password.value;
  const errorEl = document.getElementById("login-error");

  try {
    library.login(loginVal, passVal);
    errorEl.textContent = "";
    form.reset();
    refresh();
  } catch (error) {
    errorEl.textContent = error.message;
  }
});

// 4.4. ДОБАВЛЕНИЕ КНИГИ 
document.getElementById("add-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  const errorEl = document.getElementById("add-error");
  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());

  try {
    library.addBook(data);
    errorEl.textContent = "";
    form.reset();
    refresh();
  } catch (error) {
    errorEl.textContent = error.message;
  }
});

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
    
    const text = document.createElement("span");
    text.textContent = `${book.title} — взята ${loan.takenAt} `;
    li.appendChild(text);

    const btn = document.createElement("button");
    btn.textContent = "Вернуть";
    btn.addEventListener("click", () => {
      try {
        library.returnBook(loan.id);
        refresh();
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

// Запуск после загрузки DOM
document.addEventListener("DOMContentLoaded", init);