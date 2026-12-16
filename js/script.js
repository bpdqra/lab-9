document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEY = 'study_planner_lessons_v3';
    const DEFAULT_DATE = '2026-10-16';

    const defaultLessons = [
        {
            id: 1,
            date: '2026-10-16',
            timeStart: '09:00',
            timeEnd: '9:45',
            title: 'Физкультура',
            description: 'Практическое занятие',
            room: '2 спортзал',
            teacher: 'Желудкин С.В.',
            completed: true
        },
        {
            id: 2,
            date: '2026-10-16',
            timeStart: '11:00',
            timeEnd: '12:30',
            title: 'Web-программирование',
            description: 'Практическое занятие',
            room: '119',
            teacher: 'Чесноков С.Е.',
            completed: false
        },
        {
            id: 3,
            date: '2026-10-16',
            timeStart: '13:00',
            timeEnd: '14:30',
            title: 'Моделирование систем',
            description: 'Практическое занятие',
            room: '301',
            teacher: 'Ермохина А.Н.',
            completed: false
        },
        {
            id: 4,
            date: '2026-10-16',
            timeStart: '15:00',
            timeEnd: '16:30',
            title: 'Самостоятельная работа',
            description: 'Подготовка отчёта',
            room: 'Дом',
            teacher: '',
            completed: false
        },
        {
            id: 5,
            date: '2026-10-16',
            timeStart: '17:00',
            timeEnd: '18:00',
            title: 'Мобильные приложения',
            description: 'Практическое занятие',
            room: '210',
            teacher: 'Смирнов В.И.',
            completed: true
        },
        {
            id: 6,
            date: '2026-10-17',
            timeStart: '10:00',
            timeEnd: '11:30',
            title: 'Моделирование систем',
            description: 'Лекция',
            room: '204',
            teacher: 'Дедов А.Н.',
            completed: false
        }
    ];

    let lessons = loadLessons();
    let currentDate = DEFAULT_DATE;
    let currentFilter = 'all';

    const lessonsListEl = document.getElementById('lessonsList');
    const emptyStateEl = document.getElementById('emptyState');
    const dateInput = document.getElementById('dateInput');
    const formattedDateText = document.getElementById('formattedDateText');
    const sidebarDayName = document.getElementById('sidebarDayName');
    const sidebarFullDate = document.getElementById('sidebarFullDate');

    const countAllEl = document.getElementById('countAll');
    const countUpcomingEl = document.getElementById('countUpcoming');
    const countCompletedEl = document.getElementById('countCompleted');

    const progressPercentEl = document.getElementById('progressPercent');
    const circularProgressEl = document.getElementById('circularProgress');
    const completedRatioEl = document.getElementById('completedRatio');
    const statUpcomingEl = document.getElementById('statUpcoming');
    const statCompletedEl = document.getElementById('statCompleted');
    const statHoursEl = document.getElementById('statHours');

    const lessonModal = document.getElementById('lessonModal');
    const modalTitle = document.getElementById('modalTitle');
    const lessonForm = document.getElementById('lessonForm');
    const lessonIdInput = document.getElementById('lessonId');
    const lessonTitleInput = document.getElementById('lessonTitle');
    const lessonDateInput = document.getElementById('lessonDate');
    const lessonTimeStartInput = document.getElementById('lessonTimeStart');
    const lessonTimeEndInput = document.getElementById('lessonTimeEnd');
    const lessonRoomInput = document.getElementById('lessonRoom');
    const lessonTeacherInput = document.getElementById('lessonTeacher');
    const lessonDescInput = document.getElementById('lessonDesc');
    const formMessageEl = document.getElementById('formMessage');
    const deleteLessonBtn = document.getElementById('deleteLessonBtn');
    const saveLessonBtn = document.getElementById('saveLessonBtn');
    function loadLessons() {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                return [...defaultLessons];
            }
        }
        return [...defaultLessons];
    }

    function saveLessons() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(lessons));
    }

    function formatDateRu(isoDate) {
        const months = [
            'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
            'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
        ];
        const days = [
            'Воскресенье', 'Понедельник', 'Вторник', 'Среда',
            'Четверг', 'Пятница', 'Суббота'
        ];
        const [year, month, day] = isoDate.split('-').map(Number);
        const dateObj = new Date(year, month - 1, day);
        return {
            full: `${day} ${months[month - 1]} ${year}`,
            dayName: days[dateObj.getDay()]
        };
    }

    function shiftDate(isoDate, deltaDays) {
        const [year, month, day] = isoDate.split('-').map(Number);
        const dateObj = new Date(year, month - 1, day);
        dateObj.setDate(dateObj.getDate() + deltaDays);
        const y = dateObj.getFullYear();
        const m = String(dateObj.getMonth() + 1).padStart(2, '0');
        const d = String(dateObj.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    function updateDateUI() {
        dateInput.value = currentDate;
        const formatted = formatDateRu(currentDate);
        formattedDateText.textContent = formatted.full;
        sidebarFullDate.textContent = formatted.full;
        sidebarDayName.textContent = formatted.dayName;
    }

    function calculateHours(dayLessons) {
        let totalMinutes = 0;
        dayLessons.forEach(item => {
            const [sh, sm] = item.timeStart.split(':').map(Number);
            const [eh, em] = item.timeEnd.split(':').map(Number);
            const diff = (eh * 60 + em) - (sh * 60 + sm);
            if (diff > 0) totalMinutes += diff;
        });
        const hours = Math.round((totalMinutes / 60) * 10) / 10;
        return `${hours} ч`;
    }

    function renderApp() {
        updateDateUI();

        const dayLessons = lessons
            .filter(item => item.date === currentDate)
            .sort((a, b) => a.timeStart.localeCompare(b.timeStart));

        const totalCount = dayLessons.length;
        const completedCount = dayLessons.filter(item => item.completed).length;
        const upcomingCount = totalCount - completedCount;

        countAllEl.textContent = totalCount;
        countUpcomingEl.textContent = upcomingCount;
        countCompletedEl.textContent = completedCount;

        const filteredLessons = dayLessons.filter(item => {
            if (currentFilter === 'upcoming') return !item.completed;
            if (currentFilter === 'completed') return item.completed;
            return true;
        });

        lessonsListEl.innerHTML = '';
        if (filteredLessons.length === 0) {
            emptyStateEl.classList.remove('hidden');
        } else {
            emptyStateEl.classList.add('hidden');
            filteredLessons.forEach(lesson => {
                const card = document.createElement('div');
                card.className = `lesson-card${lesson.completed ? ' completed' : ''}`;

                const roomHtml = lesson.room
                    ? `<span class="meta-item"><i class="bi bi-geo-alt"></i> ${lesson.room}</span>`
                    : '';
                const teacherHtml = lesson.teacher
                    ? `<span class="meta-item"><i class="bi bi-person"></i> ${lesson.teacher}</span>`
                    : '';

                card.innerHTML = `
                    <div class="lesson-left">
                        <div class="time-badge">
                            <div>${lesson.timeStart}</div>
                            <div>${lesson.timeEnd}</div>
                        </div>
                        <div class="lesson-info">
                            <div class="lesson-title">${lesson.title}</div>
                            <div class="lesson-desc">${lesson.description || 'Без примечания'}</div>
                        </div>
                    </div>
                    <div class="lesson-meta">
                        ${roomHtml}
                        ${teacherHtml}
                    </div>
                    <div class="lesson-actions">
                        <button type="button" class="status-btn ${lesson.completed ? 'done' : 'pending'}" data-action="toggle" data-id="${lesson.id}">
                            <i class="bi ${lesson.completed ? 'bi-check-circle-fill' : 'bi-check-circle'}"></i>
                            <span>${lesson.completed ? 'Выполнено' : 'Отметить'}</span>
                        </button>
                        <button type="button" class="edit-btn" data-action="edit" data-id="${lesson.id}" title="Редактировать">
                            <i class="bi bi-three-dots-vertical"></i>
                        </button>
                    </div>
                `;
                lessonsListEl.appendChild(card);
            });
        }

        const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
        progressPercentEl.textContent = `${percent}%`;
        circularProgressEl.style.background = `conic-gradient(var(--primary) ${percent * 3.6}deg, #e2e8f0 0deg)`;
        completedRatioEl.textContent = `${completedCount} из ${totalCount}`;
        statUpcomingEl.textContent = upcomingCount;
        statCompletedEl.textContent = completedCount;
        statHoursEl.textContent = calculateHours(dayLessons);
    }
    function showFormMessage(text, type) {
        formMessageEl.textContent = text;
        formMessageEl.className = `form-message ${type}`;
    }

    function hideFormMessage() {
        formMessageEl.className = 'form-message hidden';
        formMessageEl.textContent = '';
    }

    function openAddModal() {
        hideFormMessage();
        lessonForm.reset();
        lessonIdInput.value = '';
        lessonDateInput.value = currentDate;
        lessonTimeStartInput.value = '11:00';
        lessonTimeEndInput.value = '12:30';
        modalTitle.textContent = 'Добавить занятие';
        saveLessonBtn.textContent = 'Добавить';
        deleteLessonBtn.classList.add('hidden');
        lessonModal.classList.remove('hidden');
        lessonTitleInput.focus();
    }

    function openEditModal(id) {
        const lesson = lessons.find(item => item.id === id);
        if (!lesson) return;

        hideFormMessage();
        lessonIdInput.value = lesson.id;
        lessonTitleInput.value = lesson.title;
        lessonDateInput.value = lesson.date;
        lessonTimeStartInput.value = lesson.timeStart;
        lessonTimeEndInput.value = lesson.timeEnd;
        lessonRoomInput.value = lesson.room;
        lessonTeacherInput.value = lesson.teacher;
        lessonDescInput.value = lesson.description;

        modalTitle.textContent = 'Редактирование занятия';
        saveLessonBtn.textContent = 'Сохранить';
        deleteLessonBtn.classList.remove('hidden');
        lessonModal.classList.remove('hidden');
    }

    function closeModal() {
        lessonModal.classList.add('hidden');
    }

    let warningConfirmed = false;

    lessonForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const idVal = lessonIdInput.value ? Number(lessonIdInput.value) : null;
        const title = lessonTitleInput.value.trim();
        const date = lessonDateInput.value;
        const timeStart = lessonTimeStartInput.value;
        const timeEnd = lessonTimeEndInput.value;
        const room = lessonRoomInput.value.trim();
        const teacher = lessonTeacherInput.value.trim();
        const description = lessonDescInput.value.trim();

        if (!title) {
            showFormMessage('Ошибка: введите название занятия.', 'error');
            return;
        }
        if (!date || !timeStart || !timeEnd) {
            showFormMessage('Ошибка: укажите дату, время начала и окончания.', 'error');
            return;
        }
        if (timeEnd <= timeStart) {
            showFormMessage('Ошибка: время окончания должно быть позже времени начала.', 'error');
            return;
        }

        const hasDuplicate = lessons.some(item =>
            item.id !== idVal &&
            item.date === date &&
            item.timeStart === timeStart
        );

        if (hasDuplicate && !warningConfirmed) {
            showFormMessage('Внимание: на эту дату и время уже запланировано занятие. Нажмите кнопку ещё раз, чтобы сохранить.', 'warning');
            warningConfirmed = true;
            return;
        }

        warningConfirmed = false;

        if (idVal) {
            const index = lessons.findIndex(item => item.id === idVal);
            if (index !== -1) {
                lessons[index] = {
                    ...lessons[index],
                    title,
                    date,
                    timeStart,
                    timeEnd,
                    room,
                    teacher,
                    description
                };
            }
        } else {
            const newLesson = {
                id: Date.now(),
                date,
                timeStart,
                timeEnd,
                title,
                description,
                room,
                teacher,
                completed: false
            };
            lessons.push(newLesson);
        }

        currentDate = date;
        saveLessons();
        closeModal();
        renderApp();
    });

    [lessonDateInput, lessonTimeStartInput].forEach(el => {
        el.addEventListener('input', () => {
            warningConfirmed = false;
        });
    });

    deleteLessonBtn.addEventListener('click', () => {
        const idVal = Number(lessonIdInput.value);
        if (!idVal) return;
        lessons = lessons.filter(item => item.id !== idVal);
        saveLessons();
        closeModal();
        renderApp();
    });

    lessonsListEl.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;

        const id = Number(btn.dataset.id);
        const action = btn.dataset.action;

        if (action === 'toggle') {
            const lesson = lessons.find(item => item.id === id);
            if (lesson) {
                lesson.completed = !lesson.completed;
                saveLessons();
                renderApp();
            }
        } else if (action === 'edit') {
            openEditModal(id);
        }
    });

    document.getElementById('filterGroup').addEventListener('click', (e) => {
        const btn = e.target.closest('.filter-btn');
        if (!btn) return;

        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderApp();
    });

    document.getElementById('prevDayBtn').addEventListener('click', () => {
        currentDate = shiftDate(currentDate, -1);
        renderApp();
    });

    document.getElementById('nextDayBtn').addEventListener('click', () => {
        currentDate = shiftDate(currentDate, 1);
        renderApp();
    });

    dateInput.addEventListener('change', (e) => {
        if (e.target.value) {
            currentDate = e.target.value;
            renderApp();
        }
    });

    document.getElementById('openAddModalBtn').addEventListener('click', openAddModal);
    document.getElementById('closeModalBtn').addEventListener('click', closeModal);
    document.getElementById('cancelModalBtn').addEventListener('click', closeModal);

    lessonModal.addEventListener('click', (e) => {
        if (e.target === lessonModal) closeModal();
    });

    const sidebar = document.getElementById('sidebar');
    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });

    document.getElementById('sideNav').addEventListener('click', (e) => {
        const link = e.target.closest('.side-link');
        if (!link) return;
        document.querySelectorAll('.side-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        sidebar.classList.remove('open');

        const view = link.dataset.view;
        if (view === 'today') {
            currentDate = DEFAULT_DATE;
            currentFilter = 'all';
        } else if (view === 'tasks') {
            currentFilter = 'upcoming';
        }
        document.querySelectorAll('.filter-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.filter === currentFilter);
        });
        renderApp();
    });

    renderApp();
});
