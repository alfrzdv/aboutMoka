const STORAGE_KEY = 'bookshelf:books';
const getBooks = () => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
};
const saveBooks = (books) => localStorage.setItem(STORAGE_KEY, JSON.stringify(books));

const form = document.getElementById('bookForm');
const titleEl = document.getElementById('titleForm');
const authorEl = document.getElementById('authorForm');
const dateEl = document.getElementById('dateForm');
const isCompleteEl = document.getElementById('bookFormIsComplete');

// ubah target render ke div dengan data-testid
const incompleteBookList = document.getElementById('incompleteBookList'); 
const completeBookList = document.getElementById('completeBookList');   

function setErrors(show) {
    document.querySelectorAll('.error-message')
    .forEach(m => m.style.display = show ? 'block' : 'none');
}

function clearLists() {
    incompleteBookList.innerHTML = '';
    completeBookList.innerHTML = '';
}

function createBookItem(book) {
    const bookDiv = document.createElement('div');
    bookDiv.dataset.bookid = book.id; 
    bookDiv.dataset.testid = 'bookItem';
    bookDiv.setAttribute('aria-label', `${book.title} oleh ${book.author} (${book.year})`);

    const titleDiv = document.createElement('div');
    titleDiv.dataset.testid = 'bookItemTitle';
    titleDiv.textContent = book.title;

    const authorDiv = document.createElement('div');
    authorDiv.dataset.testid = 'bookItemAuthor';
    authorDiv.textContent = `Penulis: ${book.author}`;

    const yearDiv = document.createElement('div');
    yearDiv.dataset.testid = 'bookItemYear';
    yearDiv.textContent = `Tahun: ${book.year}`;

    const actions = document.createElement('div');
    actions.style.marginTop = '8px';

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.dataset.testid = 'bookItemIsCompleteButton';
    toggleBtn.textContent = book.isComplete ? 'Belum selesai' : 'Selesai dibaca';
    toggleBtn.style.marginRight = '8px';
    toggleBtn.addEventListener('click', () => toggleComplete(book.id));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.dataset.testid = 'bookItemDeleteButton';
    delBtn.textContent = 'Hapus';
    delBtn.addEventListener('click', () => deleteBook(book.id));

    actions.appendChild(toggleBtn);
    actions.appendChild(delBtn);
    
    bookDiv.appendChild(titleDiv);
    bookDiv.appendChild(authorDiv);
    bookDiv.appendChild(yearDiv);
    bookDiv.appendChild(actions);
    
    return bookDiv;
}

function renderBooks() {
    clearLists();
    const books = getBooks();
    const unfinished = books.filter(b => b && b.isComplete === false).sort((a,b)=>b.id-a.id);
    const finished   = books.filter(b => b && b.isComplete === true ).sort((a,b)=>b.id-a.id);

    unfinished.forEach(b => incompleteBookList.appendChild(createBookItem(b)));
    finished.forEach(b => completeBookList.appendChild(createBookItem(b)));
}

function addBook({ title, author, year, isComplete }) {
    const books = getBooks();
    books.push({
        id: Number(new Date()),
        title,
        author,
        year: Number(year),
        isComplete: Boolean(isComplete),
    });
    saveBooks(books);
    renderBooks();
}

function toggleComplete(id) {
    const books = getBooks();
    const i = books.findIndex(b => String(b.id) === String(id));
    if (i !== -1) {
        books[i].isComplete = !books[i].isComplete;
        saveBooks(books);
        renderBooks();
    }
}

function deleteBook(id) {
    const ok = confirm('Hapus buku ini dari rak dan localStorage?');
    if (!ok) return;
    const next = getBooks().filter(b => String(b.id) !== String(id));
    saveBooks(next);
    renderBooks();
}

form.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = titleEl.value.trim();
    const author = authorEl.value.trim();
    const dateVal = dateEl.value.trim();
    const isComplete = isCompleteEl.checked;

    if (!title || !author || !dateVal) {
        setErrors(true);
        return;
    }
    setErrors(false);

    const year = new Date(dateVal).getFullYear();
    addBook({ title, author, year, isComplete });

    alert('Buku berhasil ditambahkan ✅');
    form.reset();
});

document.addEventListener('DOMContentLoaded', renderBooks);