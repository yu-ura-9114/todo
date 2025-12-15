// グローバル変数
let todos = [];

// DOM要素の取得
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const todoCount = document.getElementById('todo-count');

// 初期化
document.addEventListener('DOMContentLoaded', () => {
    loadTodos();
    renderTodos();
    todoForm.addEventListener('submit', handleAddTodo);
});

// localStorageからTODOを読み込む
function loadTodos() {
    try {
        const storedTodos = localStorage.getItem('todos');
        if (storedTodos) {
            todos = JSON.parse(storedTodos);
        }
    } catch (error) {
        console.error('TODOの読み込みに失敗しました:', error);
        todos = [];
    }
}

// localStorageにTODOを保存
function saveTodos() {
    try {
        localStorage.setItem('todos', JSON.stringify(todos));
    } catch (error) {
        console.error('TODOの保存に失敗しました:', error);
    }
}

// 新しいTODOを追加
function handleAddTodo(e) {
    e.preventDefault();

    const text = todoInput.value.trim();
    if (!text) return;

    const newTodo = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };

    todos.unshift(newTodo); // 先頭に追加
    saveTodos();
    renderTodos();
    todoInput.value = '';
    todoInput.focus();
}

// TODOリストを描画
function renderTodos() {
    todoList.innerHTML = '';

    if (todos.length === 0) {
        todoList.innerHTML = '<li style="text-align: center; color: #999; padding: 40px;">タスクがありません</li>';
        updateCount();
        return;
    }

    todos.forEach(todo => {
        const li = createTodoElement(todo);
        todoList.appendChild(li);
    });

    updateCount();
}

// TODO要素を作成
function createTodoElement(todo) {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    li.dataset.id = todo.id;

    // チェックボックス
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = todo.completed;
    checkbox.addEventListener('change', () => toggleComplete(todo.id));

    // テキスト
    const textSpan = document.createElement('span');
    textSpan.className = 'todo-text';
    textSpan.textContent = todo.text;

    // アクションボタン
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'todo-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'btn-edit';
    editBtn.textContent = '編集';
    editBtn.addEventListener('click', () => enterEditMode(todo.id));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-delete';
    deleteBtn.textContent = '削除';
    deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(deleteBtn);

    li.appendChild(checkbox);
    li.appendChild(textSpan);
    li.appendChild(actionsDiv);

    return li;
}

// 完了状態を切り替え
function toggleComplete(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
    }
}

// 編集モードに入る
function enterEditMode(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    const li = document.querySelector(`[data-id="${id}"]`);
    if (!li) return;

    // 現在のテキストを取得
    const currentText = todo.text;

    // 編集用の入力フィールドを作成
    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.className = 'todo-edit-input';
    editInput.value = currentText;

    // ボタンを作成
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'todo-actions';

    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn-save';
    saveBtn.textContent = '保存';
    saveBtn.addEventListener('click', () => saveEdit(id, editInput.value));

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'btn-cancel';
    cancelBtn.textContent = 'キャンセル';
    cancelBtn.addEventListener('click', () => renderTodos());

    actionsDiv.appendChild(saveBtn);
    actionsDiv.appendChild(cancelBtn);

    // 既存の内容をクリアして新しい要素を追加
    li.innerHTML = '';
    li.appendChild(editInput);
    li.appendChild(actionsDiv);

    editInput.focus();
    editInput.select();

    // Enterキーで保存
    editInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveEdit(id, editInput.value);
        }
    });

    // Escapeキーでキャンセル
    editInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            renderTodos();
        }
    });
}

// 編集を保存
function saveEdit(id, newText) {
    const trimmedText = newText.trim();
    if (!trimmedText) {
        alert('タスク内容を入力してください');
        return;
    }

    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.text = trimmedText;
        saveTodos();
        renderTodos();
    }
}

// TODOを削除
function deleteTodo(id) {
    if (confirm('このタスクを削除しますか？')) {
        todos = todos.filter(t => t.id !== id);
        saveTodos();
        renderTodos();
    }
}

// タスクカウントを更新
function updateCount() {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const active = total - completed;

    todoCount.textContent = `タスク: ${total}件（未完了: ${active}件）`;
}
