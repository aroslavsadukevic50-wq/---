$(function () {
  const library = new Library();
  const state = { query: "", genre: "", sortKey: "", sortDir: 1 };

  $(window).on("resize", () => {
    console.log("Ширина окна:", $(window).width());
  });

  const originalTitle = document.title;
  $(document).on("visibilitychange", () => {
    document.title = document.hidden ? "Вернись" : originalTitle;
  });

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

  function renderCatalog(list) {
    const $tbody = $("#books tbody").empty();

    list.forEach(book => {
      const $tr = $("<tr>", {
        class: "book",
        "data-id": book.id,
        "data-genre": book.genre,
        "data-available": book.available
      });

      [["title", book.title], ["author", book.author], ["year", book.year],
       ["genre", book.genre], ["rating", book.rating ?? ""]].forEach(([cls, val]) => {
        $("<td>", { class: cls }).text(val).appendTo($tr);
      });

      const $btn = $("<button>", {
        class: "take",
        type: "button"
      })
        .text(book.available ? "Взять" : "Выдана")
        .prop("disabled", !book.available);

      $("<td>").append($btn).appendTo($tr);
      $tbody.append($tr);
    });
  }

  $("#books thead").on("click", "th[data-sort]", function () {
    const key = $(this).data("sort");
    if (state.sortKey === key) {
      state.sortDir *= -1;
    } else {
      state.sortKey = key;
      state.sortDir = 1;
    }
    refresh();
  });

  $("#books tbody").on("click", ".take", function () {
    const id = $(this).closest("tr").data("id");
    take(id);
  });

  function renderAuth() {
    const $auth = $("#auth");
    if (!$auth.length) return;

    $auth.empty();

    if (library.currentUser) {
      $auth.append(document.createTextNode(`Здравствуйте, ${library.currentUser.name}! `));
      $("<button>", { type: "button" })
        .text("Выйти")
        .on("click", () => { library.logout(); refresh(); })
        .appendTo($auth);

      $("#login").addClass("hidden");
    } else {
      $auth.append(document.createTextNode("Гость. "));

      if (!$("#login-btn").length) {
        $("<button>", { id: "login-btn", type: "button" })
          .text("Войти")
          .on("click", function () {
            const $login = $("#login");
            $login.toggleClass("hidden");
            $(this).text($login.hasClass("hidden") ? "Войти" : "Закрыть");
          })
          .appendTo($auth);
      } else {
        $("#login-btn").appendTo($auth);
      }
    }
  }

  $("#login-form").on("submit", function (e) {
    e.preventDefault();
    const $form = $(this);
    const loginVal = $form.find('[name="login"]').val();
    const passVal = $form.find('[name="password"]').val();
    const $errorEl = $("#login-error");

    try {
      library.login(loginVal, passVal);
      $errorEl.text("");
      this.reset();
      refresh();
    } catch (error) {
      $errorEl.text(error.message);
    }
  });

  $("#add-form").on("submit", function (e) {
    e.preventDefault();
    const $form = $(this);
    const $errorEl = $("#add-error");

    const formData = $form.serializeArray();
    const data = {};
    formData.forEach(({ name, value }) => { data[name] = value; });

    data.available = $form.find('[name="available"]').is(":checked") ? "on" : undefined;

    try {
      library.addBook(data);
      $errorEl.text("");
      this.reset();
      refresh();
    } catch (error) {
      $errorEl.text(error.message);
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
    const $ul = $("#my-list").empty();
    if (!library.currentUser) return;

    library.getActiveLoans(library.currentUser.id).forEach(loan => {
      const book = library.books.find(b => b.id === loan.bookId);

      const $li = $("<li>");
      $("<span>").text(`${book.title} — взята ${loan.takenAt} `).appendTo($li);

      $("<button>", { type: "button" })
        .text("Вернуть")
        .on("click", () => {
          try {
            library.returnBook(loan.id);
            refresh();
          } catch (e) {
            alert(e.message);
          }
        })
        .appendTo($li);

      $ul.append($li);
    });
  }

  
  $("#search-form [name='q']").on("input", function () {
    state.query = $(this).val();
    refresh();
  });

  $("#search-form [name='genre']").on("change", function () {
    state.genre = $(this).val();
    refresh();
  });

  $("#search-form").on("submit", e => e.preventDefault());

  
  function renderHistory() {
    if (!$("#history-container").length) {
      const $section = $("<section>", { id: "history-container" });
      $("<h2>").text("История").appendTo($section);
      $("<ul>", { id: "history-list" }).appendTo($section);
      $section.insertAfter("#my");
    }

    const $ul = $("#history-list").empty();
    if (!library.currentUser) return;

    library.getHistory(library.currentUser.id).forEach(loan => {
      const book = library.books.find(b => b.id === loan.bookId);

      const ratingStr = loan.rating
        ? ` — Оценка: ${"★".repeat(loan.rating)}`
        : " — Без оценки";

      const $li = $("<li>").text(
        `${book.title} (возвращена ${loan.returnedAt})${ratingStr} `
      );

      if (!loan.rating) {
        const $select = $("<select>")
          .append('<option value="">Оценить...</option>')
          .append([1,2,3,4,5].map(v => `<option value="${v}">${v}</option>`).join(""))
          .on("change", function () {
            try {
              library.rateLoan(loan.id, $(this).val());
              refresh();
            } catch (err) {
              alert(err.message);
            }
          });

        $li.append($select);
      }

      $ul.append($li);
    });
  }


  init();
});