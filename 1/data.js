// data.js
let books = [];
let users = [];
let loans = [];

async function loadData() {
  try {
    const response = await fetch('seed.json');
    if (!response.ok) throw new Error('Ошибка загрузки seed.json');
    const data = await response.json();
    
    books = data.books;
    users = data.users;
    loans = data.loans;
    
    console.log('Данные успешно загружены из seed.json');
    
    // Запускаем скрипт первой работы
    if (typeof initLab1 === 'function') {
      initLab1();
    }
  } catch (error) {
    console.error('Не удалось загрузить данные:', error);
  }
}


loadData();