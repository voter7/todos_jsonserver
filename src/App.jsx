import { useState, useEffect } from 'react';
import styles from './app.module.css';

function App() {
  const [todos, setTodos] = useState([]);  // Массив задач
  const [loading, setLoading] = useState(true); // Статус загрузки данных
  const [isEditing, setIsEditing] = useState(null); // ID задачи, которая сейчас редактируется
  const [newTitle, setNewTitle] = useState(''); // временное поле для редактируемого текста
  const [searchTerm, setSearchTerm] = useState(''); // Строка поиска
  const [sortByAlpha, setSortByAlpha] = useState(false); // Флаг включения сортировки по алфавиту

  const API_URL = 'http://localhost:3005/todos';  // URL API сервера для работы с задачами

  useEffect(() => {
    fetchTodos();     // Вызов функции загрузки задач при первом рендере компонента
  }, []);

  //Загрузка задач
  const fetchTodos = () => {
    console.log('Запрос к API...');
    setLoading(true);  // статус загрузки
    fetch(API_URL)   // GET-запрос к API
      .then(res => res.json())   // JSON-ответ
      .then(data => {
        console.log('Ответ API:', data);
        // Проверка, что data — массив задач
        if (Array.isArray(data)) {
          setTodos(data);  // Устанавливаем список задач
        } else {
          setTodos([]); // оставляем существующий формат
        }
        setLoading(false);  // Отключаем статус загрузки
      })
      .catch(error => {
        console.error('Ошибка при загрузке:', error);   // Обработка ошибок
        setLoading(false);
      });
  };

  // Добавление новой задачи
  const handleAdd = () => {
    const newTodo = {
      title: 'Новая задача',
      completed: false,
    };

    fetch(API_URL, {
      method: 'POST',   // Метод POST для добавления
      headers: { 'Content-Type': 'application/json' },  // Заголовки
      body: JSON.stringify(newTodo),   // Тело — новая задача
    })
      .then(res => res.json())  // JSON-ответ
      .then(addedTodo => {
        setTodos(prev => [ ...prev, addedTodo ]);  // Добавление новой задачи к списку
      });
  };


  //Удаление задачи
  const handleDelete = (id) => {
    fetch(`${API_URL}/${id}`, {    // DELETE-запрос по ID
        method: 'DELETE'
    })
      .then(() => {
        setTodos(prev => prev.filter(todo => todo.id !== id));  // Удаление
      });
  };


  //Начало редактиования
  const handleEditStart = (id, currentTitle) => {
    setIsEditing(id);   // Запоминаем, какая задача редактируется
    setNewTitle(currentTitle);   // Устанавливаем текущий заголовок для редактирования
  };


  //Отмена редактирования
  const handleEditCancel = () => {
    setIsEditing(null);   // Снимаем режим редактирования
    setNewTitle('');    // Очищаем поле редактирования
  };


  //Сохранение изменений
  const handleEditSave = (id) => {
    fetch(`${API_URL}/${id}`, {
      method: 'PATCH',   // Метод PATCH
      headers: { 'Content-Type': 'application/json' },   // Заголовки
      body: JSON.stringify({ title: newTitle }),   // Обновляем только название задачи
    })
      .then(res => res.json())   // JSON-ответ
      .then(updatedTodo => {
        setTodos(prev => prev.map(todo => (todo.id === id ? updatedTodo : todo)));  // Обновляем состояние списка задач
        setIsEditing(null);   // Выход из режима редактирования
      });
  };


  //Обработчик изменений заголовка
  const handleChangeTitle = (e) => setNewTitle(e.target.value);  // Обновление поля редактирования
  //Обработчик поиска
  const handleSearchChange = (e) => setSearchTerm(e.target.value); // Обновление строки поиска

  // Фильтрация дел по поисковому запросу
  const filteredTodos = Array.isArray(todos)
    ? todos.filter(todo =>
        todo.title.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  // Сортировка по алфавиту
  const sortedTodos = sortByAlpha
    ? [...filteredTodos].sort((a, b) => a.title.localeCompare(b.title))
    : filteredTodos;

  return (
    <div className={styles.todoContainer}>
      <h1>Список дел</h1>

      {/* Поле поиска */}
      <input
        type="text"
        placeholder="Поиск..."
        value={searchTerm}
        onChange={handleSearchChange}
        className={styles.searchInput}
      />

      {/* Кнопка сортировки */}
      <button
        className={styles.btn}
        onClick={() => setSortByAlpha(prev => !prev)}
      >
        {sortByAlpha ? 'Отменить сортировку' : 'Сортировать по алфавиту'}
      </button>

      {loading ? (
        <p>Загрузка...</p>
      ) : sortedTodos.length > 0 ? (
        <ul className={styles.todoList} id="todoList">
          {sortedTodos.map(({ id, title, completed }) => (
            <li key={id} className={styles.todoListItem}>
              {isEditing === id ? (
                <>
                  <input
                    className={styles.inputTask}
                    type="text"
                    value={newTitle}
                    onChange={handleChangeTitle}
                  />
                  <button className={styles.btnSave} onClick={() => handleEditSave(id)}>
                    Сохранить
                  </button>
                  <button className={styles.btnCancel} onClick={handleEditCancel}>
                    Отмена
                  </button>
                </>
              ) : (
                <>
                  {title} - {completed ? 'Выполнено' : 'Не выполнено'}
                  <button className={styles.btnEdit} onClick={() => handleEditStart(id, title)}>
                    Изменить
                  </button>
                  <button className={styles.btnDelete} onClick={() => handleDelete(id)}>
                    Удалить
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.emptyMessage}>Нет задач. Нажмите "Добавить", чтобы начать.</p>
      )}
      <button className={styles.btn} onClick={handleAdd}>Добавить</button>
    </div>
  );
}

export default App;

// $ json-server --watch src/db.json --port 3005
