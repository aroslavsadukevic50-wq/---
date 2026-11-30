function initLab1() {
  console.log("=== ПР №1 (Часть А) ===");
  console.log("Данные из seed.json загружены, начинаем работу.");

  console.log("--- BOM ---");
  console.log("URL страницы:", location.href);
  console.log("Путь:", location.pathname);
  console.log("Язык браузера:", navigator.language);
  console.log("Онлайн?", navigator.onLine);
  console.log("Размер окна:", window.innerWidth, "x", window.innerHeight);
  
  console.log("--- Дерево DOM ---");
  const catalog = document.querySelector("#catalog");
  console.log("childNodes в #catalog (включая текст):", catalog.childNodes.length);
  console.log("children в #catalog (только элементы):", catalog.children.length);
  console.log("Первый дочерний элемент:", catalog.firstElementChild);
  console.log("Последний дочерний элемент:", catalog.lastElementChild);
  
  const table = document.getElementById("books");
  console.log("Ссылка на tHead:", table.tHead);
  console.log("Ссылка на tBodies[0]:", table.tBodies[0]);
  
  console.log("--- Поиск ---");
  const sortHeaders = document.querySelectorAll("th[data-sort]");
  console.log("Количество th с атрибутом data-sort:", sortHeaders.length);
  
  const requiredFields = document.querySelectorAll("[required]");
  console.log("Количество элементов с required:", requiredFields.length);
  
  console.log("--- Работа с данными ---");
  
  const tbody = table.tBodies[0];
  if (books.length > 0) {
    const book = books[0];
    const tr = document.createElement("tr");
    tr.dataset.id = book.id;
    
    const tdTitle = document.createElement("td");
    tdTitle.textContent = book.title;
    tr.appendChild(tdTitle);
    
    tbody.appendChild(tr);
    
    console.log("Добавлена тестовая строка. Её dataset.id:", tr.dataset.id);
    console.log("Текст ячейки:", tr.firstElementChild.textContent);

    tr.remove();
    console.log("Строка удалена из DOM");
  }

  console.log("=== ПР №1 завершена ===");
}