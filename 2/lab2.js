// lab2.js
function initLab2() {
  console.log("=== ПР №2 (Часть А) ===");

  // 2.5. Каталог из массива (СНАЧАЛА РИСУЕМ ТАБЛИЦУ)
 
  const tbody = document.querySelector("#books tbody");
  
  function createRow(book) {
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
    tdAction.appendChild(btn);
    tr.appendChild(tdAction);

    return tr;
  }

  function renderCatalog(listData) {
    tbody.replaceChildren();
    listData.forEach(book => tbody.appendChild(createRow(book)));
  }

  // Вызываем базовую отрисовку
  renderCatalog(books);


 
  // 2.1. Текст и разметка
 
  document.querySelector("h1").textContent = "Библиотека колледжа";
  document.querySelector("#year").textContent = new Date().getFullYear();

  const auth = document.querySelector("#auth");
  auth.textContent = "Здравствуйте, Анна!";
  auth.insertAdjacentHTML("beforeend", ' <a href="#">Выйти</a>');
  // Вариант 2: innerHTML (оставляем жирный шрифт на экране)
  auth.innerHTML = "Здравствуйте, <b>Анна</b>! <a href='#'>Выйти</a>";


  
  // 2.2. Атрибуты и data-*

  console.log([...document.querySelectorAll("th[data-sort]")].map(th => th.dataset.sort));

  document.querySelectorAll(".take").forEach(btn => {
    btn.setAttribute("title", btn.disabled ? "Книга выдана" : "Взять книгу");
  });

  // «Возвращаем» Гиперион
  const row6 = document.querySelector('tr[data-id="6"]');
  if (row6) {
    row6.dataset.available = "true";
    const btn6 = row6.querySelector(".take");
    if (btn6) {
      btn6.disabled = false;
      btn6.textContent = "Взять";
      btn6.setAttribute("title", "Взять книгу");
    }
  }

  // 2.3. Классы и стили
  
  document.querySelectorAll("tr.book").forEach(tr => {
    const ratingCell = tr.querySelector(".rating");
    if (ratingCell && Number(ratingCell.textContent) >= 4.5) {
      tr.classList.add("highlight");
    }
  });

  // Демонстрация style
  document.querySelectorAll('tr.book[data-available="false"]').forEach(tr => {
    tr.style.opacity = "0.5"; // Это визуально покажет недоступные (Солярис)
  });


  // 2.4. Создаём и перемещаем элементы
  
  const list = document.querySelector("#my-list");
  list.replaceChildren(); // Очищаем то, что было в HTML

  // 1. В конец — «Гиперион»
  const li1 = document.createElement("li"); li1.textContent = "Гиперион"; list.append(li1);
  // 2. В начало — «Война и мир»
  const li2 = document.createElement("li"); li2.textContent = "Война и мир"; list.prepend(li2);
  // 3. После первого — «Собачье сердце»
  const li3 = document.createElement("li"); li3.textContent = "Собачье сердце"; list.firstElementChild.after(li3);
  // 4. Удалить последний
  if (list.lastElementChild) list.lastElementChild.remove();
  // 5. Заменить второй на «Солярис»
  if (list.children[1]) {
    const li5 = document.createElement("li"); li5.textContent = "Солярис";
    list.children[1].replaceWith(li5);
  }

  // 6. Копия строки в таблицу
  if (tbody && tbody.querySelector("tr.book")) {
    const copy = tbody.querySelector("tr.book").cloneNode(true);
    copy.dataset.id = "7";
    const titleCell = copy.querySelector(".title");
    if (titleCell) titleCell.textContent = "Копия";
    tbody.append(copy);
  }


  // 2.6. «Мои книги» из loans (в самом конце!)

  function renderMyBooks(userId) {
    list.replaceChildren();
    const active = loans.filter(l => l.userId === userId && l.returnedAt === null);
    
    if (!active.length) {
      const p = document.createElement("p"); p.textContent = "Нет активных книг"; list.appendChild(p);
      return;
    }

    active.forEach(loan => {
      const book = books.find(b => b.id === loan.bookId);
      const li = document.createElement("li");
      li.dataset.bookId = loan.bookId;
      li.textContent = `${book.title} — взята ${loan.takenAt}`;
      list.appendChild(li);
    });
  }

  // Вызываем отрисовку моих книг для Анны
  renderMyBooks(1); 

  console.log("=== ПР №2 (Часть А) выполнена ===");
}

// Вызов функции
initLab2();