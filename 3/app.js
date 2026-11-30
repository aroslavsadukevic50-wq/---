// app.js
const library = new Library({ books, users, loans });
library.currentUser = users[0]; // Пока нет входа — Анна

// Состояние поиска и сортировки
const state = { query: "", genre: "", sortKey: "", sortDir: 1 };

function refresh() {
  renderCatalog(library.find(state));
  renderMyBooks();
}

// Рендер каталога 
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
    
    // 3.5. Подписка на кнопку «Взять»
    btn.addEventListener("click", () => take(book.id));
    
    tdAction.appendChild(btn);
    tr.appendChild(tdAction);
    tbody.appendChild(tr);
  });
}

// 3.5. Функция выдачи 
function take(bookId) {
  try {
    library.takeBook(bookId);
    refresh(); // Перерисовать страницу после успеха
  } catch (e) {
    alert(e.message); // Показываем ошибку (если книга выдана, или нет входа)
  }
}

//  3.5. Рендер «Мои книги» 
function renderMyBooks() {
  const ul = document.querySelector("#my-list");
  ul.replaceChildren();
  if (!library.currentUser) return;
  
  library.getActiveLoans(library.currentUser.id).forEach(loan => {
    const book = library.books.find(b => b.id === loan.bookId);
    const li = document.createElement("li");
    li.textContent = `${book.title} — взята ${loan.takenAt}`;
    ul.appendChild(li);
  });
}

//  3.2. События формы входа 
const loginBtn = document.getElementById("login-btn");
const loginSec = document.getElementById("login");

if (loginBtn && loginSec) {
  loginBtn.addEventListener("click", () => {
    loginSec.classList.toggle("hidden");
    loginBtn.textContent = loginSec.classList.contains("hidden") ? "Войти" : "Закрыть";
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      loginSec.classList.add("hidden");
      loginBtn.textContent = "Войти";
    }
  });
}

// 3.2. Два обработчика на h1
const h1 = document.querySelector("h1");
if (h1) {
  const hA = () => console.log("handler A");
  const hB = () => console.log("handler B");
  h1.addEventListener("click", hA);
  h1.addEventListener("click", hB);
  // Снимаем второй обработчик через 3 секунды
  setTimeout(() => {
    h1.removeEventListener("click", hB);
    console.log("handler B снят");
  }, 3000);
}

// 3.2. Логи кликов по странице
document.addEventListener("click", e => {
  console.log("Клик:", e.type, "| Элемент:", e.target.tagName, "| Координаты:", e.clientX, e.clientY);
});

// --- 3.4. Поиск, фильтр, сортировка ---
const searchForm = document.getElementById("search-form");
if (searchForm) {
  searchForm.elements.q.addEventListener("input", e => {
    state.query = e.target.value;
    refresh();
  });
  
  searchForm.elements.genre.addEventListener("change", e => {
    state.genre = e.target.value;
    refresh();
  });
  
  searchForm.addEventListener("submit", e => e.preventDefault()); // Чтобы не перезагружалась
}

document.querySelectorAll("th[data-sort]").forEach(th => {
  th.addEventListener("click", () => {
    const key = th.dataset.sort;
    if (state.sortKey === key) {
      state.sortDir *= -1; // Меняем порядок, если клик повторный
    } else {
      state.sortKey = key;
      state.sortDir = 1;
    }
    refresh();
  });
});

// Стартовая отрисовка
refresh();