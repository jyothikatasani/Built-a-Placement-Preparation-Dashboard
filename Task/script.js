// script.js
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    loadTheme();
    setupNavigation();
    setupModals();
    renderAllData();
    setupCharts();
}

// State Management & LocalStorage
const STORAGE_KEY = 'careerPrepData';
const defaultData = {
    theme: 'light',
    dsa: [
        { topic: 'Arrays', status: 'Not Started', problems: 45, solved: 0 },
        { topic: 'Strings', status: 'In Progress', problems: 30, solved: 15 },
        { topic: 'Linked List', status: 'Not Started', problems: 20, solved: 0 },
        { topic: 'Two Pointers', status: 'Completed', problems: 25, solved: 25 },
        { topic: 'Binary Search', status: 'Not Started', problems: 35, solved: 0 },
        { topic: 'Trees', status: 'Completed', problems: 50, solved: 50 },
        { topic: 'Dynamic Programming', status: 'In Progress', problems: 70, solved: 10 }
    ],
    java: [
        { topic: 'OOP Concepts', status: 'Completed' },
        { topic: 'Collections Framework', status: 'In Progress' },
        { topic: 'Multithreading', status: 'Not Started' },
        { topic: 'Generics', status: 'Not Started' },
        { topic: 'Exception Handling', status: 'Completed' },
        { topic: 'Java 8 Features', status: 'Not Started' }
    ],
    sql: [
        { topic: 'SELECT & WHERE', status: 'Completed' },
        { topic: 'Joins & Subqueries', status: 'In Progress' },
        { topic: 'Aggregate Functions', status: 'Completed' },
        { topic: 'Normalization', status: 'Completed' },
        { topic: 'Transactions & ACID', status: 'Not Started' },
        { topic: 'Indexing', status: 'Not Started' }
    ],
    aptitude: [
        { topic: 'Number System', status: 'Completed' },
        { topic: 'Time & Work', status: 'Not Started' },
        { topic: 'Probability', status: 'Completed' },
        { topic: 'Permutations & Combinations', status: 'In Progress' },
        { topic: 'Logical Reasoning', status: 'Not Started' }
    ],
    codingProblems: [
        { name: 'Two Sum', topic: 'Arrays', diff: 'Easy', company: 'TCS', status: 'Completed' },
        { name: 'LRU Cache', topic: 'Linked List', diff: 'Hard', company: 'Amazon', status: 'Not Started' },
        { name: 'Valid Parentheses', topic: 'Stack', diff: 'Medium', company: 'Infosys', status: 'In Progress' },
        { name: 'Merge Intervals', topic: 'Arrays', diff: 'Medium', company: 'Cognizant', status: 'Completed' },
        { name: 'Kth Largest Element', topic: 'Heaps', diff: 'Medium', company: 'Wipro', status: 'Not Started' }
    ],
    companies: [
        { name: 'TCS', progress: 60 },
        { name: 'Infosys', progress: 45 },
        { name: 'Cognizant', progress: 80 },
        { name: 'Accenture', progress: 30 },
        { name: 'Capgemini', progress: 10 }
    ],
    notes: [
        { title: 'HashMap Internals', content: 'In Java 8, HashMap resolves collisions using a balanced tree (O(log n)) instead of a linked list if the bucket size exceeds 8.' },
        { title: 'ACID Properties', content: 'Atomicity, Consistency, Isolation, Durability are the core properties of database transactions.' }
    ],
    tasks: [
        { name: 'Revise Graph Algorithms', subject: 'DSA', priority: 'High', status: 'Pending' },
        { name: 'Take Aptitude Mock test', subject: 'Aptitude', priority: 'Medium', status: 'Completed' }
    ]
};

function getData() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultData;
}
function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Theme
function loadTheme() {
    const data = getData();
    if(data.theme === 'dark') {
        document.body.classList.add('dark-mode');
    }
    document.getElementById('theme-toggle').addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const currentData = getData();
        currentData.theme = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
        saveData(currentData);
        setupCharts(); 
    });
}

// Navigation (SPA Routing)
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page');
    
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const target = item.getAttribute('data-target');
            
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            pages.forEach(page => page.classList.remove('active'));
            document.getElementById(`page-${target}`).classList.add('active');

            if(window.innerWidth <= 768) {
                document.getElementById('sidebar').classList.remove('open');
            }
        });
    });

    document.getElementById('menu-toggle').addEventListener('click', () => {
        document.getElementById('sidebar').classList.add('open');
    });
    document.getElementById('close-sidebar').addEventListener('click', () => {
        document.getElementById('sidebar').classList.remove('open');
    });

    document.getElementById('global-search').addEventListener('input', (e) => {
        if(e.target.value.length > 2) {
            showToast('Searching for: ' + e.target.value);
        }
    });

    // Wire Mock Test Buttons
    document.querySelectorAll('#page-mocktests .btn').forEach(btn => {
        btn.addEventListener('click', () => showToast('Mock Test engine loading...'));
    });
}

// UI Rendering
function renderAllData() {
    renderModule('dsa-content', 'dsa', true);
    renderModule('java-content', 'java');
    renderModule('sql-content', 'sql');
    renderModule('aptitude-content', 'aptitude');
    renderCodingProblems();
    renderCompanies();
    renderNotes();
    renderTasks();
    updateDashboardStats();
}

function updateDashboardStats() {
    const data = getData();
    let totalTopics = 0;
    let completedTopics = 0;
    
    ['dsa', 'java', 'sql', 'aptitude'].forEach(mod => {
        data[mod].forEach(t => {
            totalTopics++;
            if(t.status === 'Completed') completedTopics++;
        });
    });

    const progress = totalTopics > 0 ? Math.round((completedTopics/totalTopics)*100) : 0;
    document.getElementById('stat-progress').innerText = `${progress}%`;
    document.getElementById('stat-topics').innerText = completedTopics;
    
    let solved = 0;
    data.dsa.forEach(t => { if(t.solved) solved += t.solved; });
    const additionalCoding = data.codingProblems.filter(p=>p.status==='Completed').length;
    document.getElementById('stat-problems').innerText = solved + additionalCoding;
}

function renderModule(containerId, dataKey, hasProblems = false) {
    const container = document.getElementById(containerId);
    if(!container) return;
    const data = getData();
    const items = data[dataKey];
    container.innerHTML = '';
    
    items.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'module-item';
        
        let prog = 0;
        if (hasProblems) {
            prog = Math.round((item.solved/item.problems)*100);
        } else {
            prog = item.status === 'Completed' ? 100 : (item.status === 'In Progress' ? 50 : 0);
        }
        
        div.innerHTML = `
            <div class="module-item-left">
                <h4>${item.topic}</h4>
                ${hasProblems ? `<small class="text-muted">${item.solved} / ${item.problems} Problems Solved</small>` : ''}
            </div>
            <div class="module-item-right">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${prog}%"></div>
                </div>
                <select class="status-select" data-key="${dataKey}" data-index="${index}">
                    <option ${item.status==='Not Started'?'selected':''}>Not Started</option>
                    <option ${item.status==='In Progress'?'selected':''}>In Progress</option>
                    <option ${item.status==='Completed'?'selected':''}>Completed</option>
                </select>
            </div>
        `;
        container.appendChild(div);
    });

    container.querySelectorAll('.status-select').forEach(sel => {
        sel.addEventListener('change', (e) => {
            const k = e.target.getAttribute('data-key');
            const idx = e.target.getAttribute('data-index');
            const dataToUpdate = getData();
            dataToUpdate[k][idx].status = e.target.value;
            
            if(hasProblems && e.target.value === 'Completed') {
                dataToUpdate[k][idx].solved = dataToUpdate[k][idx].problems;
            } else if (hasProblems && e.target.value === 'Not Started') {
                 dataToUpdate[k][idx].solved = 0;
            }
            
            saveData(dataToUpdate);
            renderModule(containerId, dataKey, hasProblems);
            updateDashboardStats();
            setupCharts();
            showToast('Progress updated!');
        });
    });
}

function renderCodingProblems() {
    const tbody = document.getElementById('coding-tbody');
    if(!tbody) return;
    const data = getData();
    tbody.innerHTML = '';
    
    data.codingProblems.forEach(p => {
        let diffClass = p.diff === 'Easy' ? 'easy' : (p.diff === 'Medium' ? 'medium' : 'hard');
        let icon = p.status === 'Completed' ? '<i class="fas fa-check-circle" style="color:var(--success)"></i>' : '<i class="far fa-circle" style="color:var(--text-muted)"></i>';
        
        tbody.innerHTML += `
            <tr>
                <td>${icon}</td>
                <td style="font-weight: 600;">${p.name}</td>
                <td>${p.topic}</td>
                <td><span class="badge-difficulty ${diffClass}">${p.diff}</span></td>
            </tr>
        `;
    });
}

function renderCompanies() {
    const container = document.getElementById('companies-grid');
    if(!container) return;
    const data = getData();
    container.innerHTML = '';
    
    data.companies.forEach(c => {
        container.innerHTML += `
            <div class="stat-card" style="flex-direction:column; align-items:flex-start;">
                <h3 style="font-size: 1.25rem; margin-bottom: 5px;">${c.name}</h3>
                <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 15px;">Interview & Coding Track</p>
                <div style="width:100%;">
                    <div class="progress-bar" style="width: 100%;">
                        <div class="progress-fill" style="width: ${c.progress}%"></div>
                    </div>
                </div>
                <p style="margin-top:10px; font-size:1rem; font-weight:700; color:var(--primary);">${c.progress}% Prepared</p>
                <button class="btn btn-primary btn-block" style="padding:12px;" onclick="showToast('Loading track for ${c.name}...')">Open Track</button>
            </div>
        `;
    });
}

// Modals Setup
function setupModals() {
    const noteModal = document.getElementById('note-modal');
    document.getElementById('btn-add-note')?.addEventListener('click', () => noteModal.classList.add('show'));
    document.getElementById('close-note-modal')?.addEventListener('click', () => noteModal.classList.remove('show'));

    document.getElementById('note-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('note-title').value;
        const content = document.getElementById('note-content').value;
        const data = getData();
        data.notes.unshift({ title, content });
        saveData(data);
        renderNotes();
        noteModal.classList.remove('show');
        e.target.reset();
        showToast('Note created successfully!');
    });
    
    const taskModal = document.getElementById('task-modal');
    document.getElementById('btn-add-task')?.addEventListener('click', () => taskModal.classList.add('show'));
    document.getElementById('close-task-modal')?.addEventListener('click', () => taskModal.classList.remove('show'));
    
    document.getElementById('task-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('task-name').value;
        const subject = document.getElementById('task-subject').value;
        const priority = document.getElementById('task-priority').value;
        const data = getData();
        data.tasks.unshift({ name, subject, priority, status: 'Pending' });
        saveData(data);
        renderTasks();
        taskModal.classList.remove('show');
        e.target.reset();
        showToast('Study task added!');
    });
}

function renderNotes() {
    const grid = document.getElementById('notes-grid');
    if(!grid) return;
    const data = getData();
    grid.innerHTML = '';
    
    data.notes.forEach((note, index) => {
        grid.innerHTML += `
            <div class="note-card">
                <button class="note-delete" onclick="deleteNote(${index})"><i class="fas fa-trash"></i></button>
                <div class="note-title">${note.title}</div>
                <div class="note-content">${note.content}</div>
            </div>
        `;
    });
}

window.deleteNote = function(index) {
    const data = getData();
    data.notes.splice(index, 1);
    saveData(data);
    renderNotes();
    showToast('Note deleted');
};

function renderTasks() {
    const list = document.getElementById('tasks-list');
    if(!list) return;
    const data = getData();
    list.innerHTML = '';
    
    data.tasks.forEach((task, index) => {
        let pColor = task.priority === 'High' ? 'var(--danger)' : (task.priority === 'Medium' ? 'var(--warning)' : 'var(--success)');
        
        list.innerHTML += `
            <div class="module-item">
                <div class="module-item-left">
                    <h4 style="text-decoration: ${task.status === 'Completed' ? 'line-through' : 'none'}; color: ${task.status === 'Completed' ? 'var(--text-muted)' : 'var(--text-main)'}; font-size: 1.1rem;">${task.name}</h4>
                    <span class="badge" style="background-color: ${pColor}; color: white; display: inline-block; width: max-content; margin-top: 8px;">${task.priority} Priority • ${task.subject}</span>
                </div>
                <div class="module-item-right" style="gap: 10px;">
                    <button class="btn" style="padding: 10px 18px; border:1px solid ${task.status === 'Completed' ? 'transparent' : 'var(--border)'}; background: ${task.status === 'Completed' ? 'var(--success)' : 'transparent'}; color: ${task.status === 'Completed' ? 'white' : 'var(--text-main)'};" onclick="toggleTask(${index})">
                        ${task.status==='Completed' ? '<i class="fas fa-check"></i> Done' : 'Mark Done'}
                    </button>
                    <button class="btn" style="padding: 10px 15px; border: 1px solid var(--danger); background: transparent; color: var(--danger);" onclick="deleteTask(${index})"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `;
    });
}

window.toggleTask = function(index) {
    const data = getData();
    data.tasks[index].status = data.tasks[index].status === 'Completed' ? 'Pending' : 'Completed';
    saveData(data);
    renderTasks();
};

window.deleteTask = function(index) {
    const data = getData();
    data.tasks.splice(index, 1);
    saveData(data);
    renderTasks();
    showToast('Task removed');
}

function showToast(msg) {
    const t = document.getElementById('toast');
    t.innerHTML = `<i class="fas fa-check-circle" style="margin-right: 8px;"></i> ${msg}`;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3000);
}

// Chart.js 
let subjectChartInstance = null;
let weeklyChartInstance = null;

function setupCharts() {
    const data = getData();
    
    const catProgress = (category) => {
        let total = 0, comp = 0;
        data[category].forEach(t => {
            total++;
            if(t.status === 'Completed') comp++;
        });
        return total > 0 ? Math.round((comp/total)*100) : 0;
    };

    const isDark = document.body.classList.contains('dark-mode');
    const textColor = isDark ? '#f8fafc' : '#64748b';
    const gridColor = isDark ? '#334155' : '#e2e8f0';

    const ctx1 = document.getElementById('subjectProgressChart');
    if(ctx1) {
        if(subjectChartInstance) subjectChartInstance.destroy();
        subjectChartInstance = new Chart(ctx1, {
            type: 'bar',
            data: {
                labels: ['Java', 'DSA', 'SQL', 'Aptitude'],
                datasets: [{
                    label: 'Completion Progress (%)',
                    data: [catProgress('java'), catProgress('dsa'), catProgress('sql'), catProgress('aptitude')],
                    backgroundColor: ['#4f46e5', '#10b981', '#f59e0b', '#ef4444'],
                    borderRadius: 6,
                    barThickness: 30
                }]
            },
            options: { 
                responsive: true, 
                plugins: { legend: { display: false } },
                scales: { 
                    y: { 
                        beginAtZero: true, 
                        max: 100,
                        grid: { color: gridColor },
                        ticks: { color: textColor }
                    },
                    x: {
                        grid: { align:'center', color: 'transparent' },
                        ticks: { color: textColor }
                    }
                } 
            }
        });
    }

    const ctx2 = document.getElementById('weeklyStudyChart');
    if(ctx2) {
        if(weeklyChartInstance) weeklyChartInstance.destroy();
        weeklyChartInstance = new Chart(ctx2, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Study Hours',
                    data: [3, 5, 2, 6, 4, 8, 3], // Mocked daily hours
                    borderColor: '#10b981',
                    borderWidth: 3,
                    tension: 0.4,
                    pointBackgroundColor: '#10b981',
                    pointBorderColor: '#ffffff',
                    pointRadius: 6,
                    fill: true,
                    backgroundColor: 'rgba(16, 185, 129, 0.15)'
                }]
            },
            options: { 
                responsive: true,
                plugins: { legend: { display: false } },
                scales: { 
                    y: { 
                        beginAtZero: true,
                        grid: { color: gridColor },
                        ticks: { color: textColor }
                    },
                    x: {
                        grid: { color: 'transparent' },
                        ticks: { color: textColor }
                    }
                } 
            }
        });
    }
}
