(function () {
    if (!window.ELEARN_DATA) {
        return;
    }

    const ROOT = document.body.dataset.root || '.';
    const API_URL = ROOT === '.' ? 'php/api.php' : ROOT + '/php/api.php';
    const QUIZ_DURATION_SECONDS = 30 * 60;
    const WARNING_LIMIT = 2;
    const LAST_ATTEMPT_KEY = 'elearn_last_attempt_id';
    const DEFAULT_ADMIN = {
        email: 'admin@elearnfront.com',
        password: 'admin123'
    };

    let sessionCache;

    function pathTo(fileName) {
        return ROOT === '.' ? fileName : ROOT + '/' + fileName;
    }

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function setText(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }

    function setHtml(id, html) {
        const element = document.getElementById(id);
        if (element) {
            element.innerHTML = html;
        }
    }

    function showMessage(targetId, message, type) {
        const element = document.getElementById(targetId);
        if (!element) {
            return;
        }

        element.className = 'message-box ' + (type || '');
        element.textContent = message;
        element.classList.remove('is-hidden');
    }

    function clearMessage(targetId) {
        const element = document.getElementById(targetId);
        if (!element) {
            return;
        }

        element.textContent = '';
        element.className = 'message-box is-hidden';
    }

    function showToast(message) {
        let stack = document.querySelector('.toast-stack');
        if (!stack) {
            stack = document.createElement('div');
            stack.className = 'toast-stack';
            document.body.appendChild(stack);
        }

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        stack.appendChild(toast);

        window.setTimeout(function () {
            toast.remove();
        }, 2800);
    }

    function parseDateValue(value) {
        if (!value) {
            return null;
        }

        const normalized = String(value).includes('T') ? String(value) : String(value).replace(' ', 'T');
        const date = new Date(normalized);
        return Number.isNaN(date.getTime()) ? null : date;
    }

    function formatDateTime(value) {
        const date = parseDateValue(value);
        if (!date) {
            return '--';
        }

        return date.toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function formatDate(value) {
        const date = parseDateValue(value);
        if (!date) {
            return '--';
        }

        return date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    }

    function formatTimer(totalSeconds) {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
    }

    function shuffleArray(items) {
        const copy = items.slice();

        for (let index = copy.length - 1; index > 0; index -= 1) {
            const randomIndex = Math.floor(Math.random() * (index + 1));
            const temp = copy[index];
            copy[index] = copy[randomIndex];
            copy[randomIndex] = temp;
        }

        return copy;
    }

    function shuffleQuestionOptions(question) {
        const optionRows = question.options.map(function (option, index) {
            return {
                text: option,
                originalIndex: index
            };
        });
        const shuffled = shuffleArray(optionRows);

        return Object.assign({}, question, {
            options: shuffled.map(function (item) {
                return item.text;
            }),
            correctIndex: shuffled.findIndex(function (item) {
                return item.originalIndex === question.correctIndex;
            })
        });
    }

    function average(values) {
        if (!values.length) {
            return 0;
        }

        const total = values.reduce(function (sum, item) {
            return sum + item;
        }, 0);

        return Math.round(total / values.length);
    }

    function getPerformanceBand(percentage) {
        return window.ELEARN_DATA.performanceBands.find(function (band) {
            return percentage >= band.min && percentage <= band.max;
        }) || window.ELEARN_DATA.performanceBands[window.ELEARN_DATA.performanceBands.length - 1];
    }

    function getDifficultyDescription(label) {
        const item = window.ELEARN_DATA.difficultyGuides.find(function (guide) {
            return guide.label === label;
        });

        return item ? item.description : '';
    }

    function buildDifficultyScoreSummary(review) {
        const groups = {
            Easy: { label: 'Easy', total: 0, correct: 0 },
            Moderate: { label: 'Moderate', total: 0, correct: 0 },
            Hard: { label: 'Hard', total: 0, correct: 0 }
        };

        review.forEach(function (item) {
            const key = item.difficulty || 'Moderate';
            if (!groups[key]) {
                groups[key] = { label: key, total: 0, correct: 0 };
            }
            groups[key].total += 1;
            if (item.isCorrect) {
                groups[key].correct += 1;
            }
        });

        return ['Easy', 'Moderate', 'Hard'].map(function (key) {
            return groups[key];
        });
    }

    function buildStatusMarkup(status) {
        const className = String(status || '').toLowerCase().replace(/\s+/g, '-');
        return '<span class="status-text"><span class="status-dot ' + escapeHtml(className) + '"></span>' + escapeHtml(status || 'Unknown') + '</span>';
    }

    function renderEmptyState(message) {
        return '<div class="empty-state">' + escapeHtml(message) + '</div>';
    }

    async function api(action, options) {
        const settings = options || {};
        const method = (settings.method || 'GET').toUpperCase();
        const searchParams = new URLSearchParams();
        searchParams.set('action', action);

        if (settings.query) {
            Object.keys(settings.query).forEach(function (key) {
                const value = settings.query[key];
                if (value !== undefined && value !== null && value !== '') {
                    searchParams.set(key, String(value));
                }
            });
        }

        const requestOptions = {
            method: method,
            credentials: 'same-origin',
            headers: {}
        };

        if (method !== 'GET') {
            requestOptions.headers['Content-Type'] = 'application/json';
            requestOptions.body = JSON.stringify(settings.body || {});
        }

        const response = await fetch(API_URL + '?' + searchParams.toString(), requestOptions);
        const raw = await response.text();
        let payload = null;

        try {
            payload = JSON.parse(raw);
        } catch (error) {
            const lowerRaw = raw.toLowerCase();
            const isPhpSource = raw.indexOf('<?php') >= 0;
            const isHtmlError = lowerRaw.indexOf('<!doctype') >= 0 || lowerRaw.indexOf('<html') >= 0;
            const isLocalPreview = window.location.protocol === 'file:' || window.location.port === '5500';
            const launchHint = 'Open the project through XAMPP using http://localhost/E-LEARN-FRONT/login.html, not VS Code Live Server or direct file preview.';

            payload = {
                success: false,
                message: isPhpSource || isHtmlError || isLocalPreview
                    ? launchHint
                    : 'The server returned an unreadable response.'
            };
        }

        if (!response.ok || !payload.success) {
            throw new Error(payload.message || 'Something went wrong while contacting the server.');
        }

        return payload;
    }

    async function getSession(forceRefresh) {
        if (!forceRefresh && sessionCache !== undefined) {
            return sessionCache;
        }

        try {
            const payload = await api('session');
            sessionCache = payload.account || null;
        } catch (error) {
            sessionCache = null;
        }

        return sessionCache;
    }

    async function handleLogout() {
        const session = await getSession();

        try {
            await api('logout', {
                method: 'POST',
                body: {}
            });
        } catch (error) {
            showToast(error.message);
        }

        sessionCache = null;
        window.location.href = pathTo(session && session.role === 'admin' ? 'admin-login.html' : 'login.html');
    }

    function bindLogoutButtons() {
        document.querySelectorAll('[data-action="logout-student"], [data-action="logout-admin"], [data-dynamic-logout="true"]').forEach(function (button) {
            button.addEventListener('click', handleLogout);
        });
    }

    function syncAuthButtons(session) {
        const role = session ? session.role : null;

        document.querySelectorAll('[data-auth-role="student"]').forEach(function (element) {
            element.classList.toggle('is-hidden', role !== 'student');
        });

        document.querySelectorAll('[data-auth-role="admin"]').forEach(function (element) {
            element.classList.toggle('is-hidden', role !== 'admin');
        });

        document.querySelectorAll('[data-dynamic-logout="true"]').forEach(function (button) {
            button.remove();
        });

        if (!role) {
            return;
        }

        document.querySelectorAll('.header-inner, .quiz-topbar').forEach(function (container) {
            let actions = container.querySelector('.header-actions');
            const hasRoleButton = container.querySelector('[data-auth-role="' + role + '"]');
            if (hasRoleButton) {
                return;
            }

            if (!actions) {
                actions = document.createElement('div');
                actions.className = 'header-actions';
                container.appendChild(actions);
            }

            const logoutButton = document.createElement('button');
            logoutButton.type = 'button';
            logoutButton.className = 'ghost-button';
            logoutButton.dataset.dynamicLogout = 'true';
            logoutButton.textContent = 'Logout';
            logoutButton.addEventListener('click', handleLogout);
            actions.appendChild(logoutButton);
        });
    }

    async function requireRole(role) {
        const session = await getSession(true);
        syncAuthButtons(session);

        if (!session || session.role !== role) {
            window.location.href = pathTo(role === 'admin' ? 'admin-login.html' : 'login.html');
            return null;
        }

        return session;
    }

    function getCourseTitle(courseKey) {
        const course = window.ELEARN_DATA.getCourseById(courseKey);
        return course ? course.title : courseKey;
    }

    function getCourse(courseKey) {
        return window.ELEARN_DATA.getCourseById(courseKey) || window.ELEARN_DATA.courses[0];
    }

    function getSubject(courseKey, subjectKey) {
        return window.ELEARN_DATA.getSubjectById(courseKey, subjectKey);
    }

    function getManagedSubjects(courseKey, availableOnly) {
        const course = getCourse(courseKey);
        if (!course) {
            return [];
        }

        return course.subjects.filter(function (subject) {
            return !availableOnly || subject.status === 'available';
        });
    }

    function fillCourseOptions(target, selectedCourseKey) {
        const select = typeof target === 'string' ? document.getElementById(target) : target;
        if (!select) {
            return;
        }

        select.innerHTML = window.ELEARN_DATA.courses.map(function (course) {
            const selected = course.id === selectedCourseKey ? ' selected' : '';
            return '<option value="' + escapeHtml(course.id) + '"' + selected + '>' + escapeHtml(course.title) + '</option>';
        }).join('');
    }

    function fillSubjectOptions(target, courseKey, selectedSubjectKey, options) {
        const select = typeof target === 'string' ? document.getElementById(target) : target;
        const settings = options || {};
        const subjects = getManagedSubjects(courseKey, !!settings.availableOnly);
        if (!select) {
            return [];
        }

        select.innerHTML = subjects.map(function (subject) {
            const selected = subject.id === selectedSubjectKey ? ' selected' : '';
            const suffix = subject.status === 'upcoming' ? ' (Upcoming)' : '';
            return '<option value="' + escapeHtml(subject.id) + '"' + selected + '>' + escapeHtml(subject.title + suffix) + '</option>';
        }).join('');

        return subjects;
    }

    function buildStudentInsights(attempts) {
        const grouped = {};

        attempts.forEach(function (attempt) {
            const key = attempt.courseKey + '::' + attempt.subjectKey;
            if (!grouped[key]) {
                grouped[key] = {
                    courseTitle: attempt.courseTitle,
                    subjectTitle: attempt.subjectTitle,
                    percentages: []
                };
            }
            grouped[key].percentages.push(attempt.percentage);
        });

        const subjectRows = Object.keys(grouped).map(function (key) {
            const item = grouped[key];
            return {
                courseTitle: item.courseTitle,
                subjectTitle: item.subjectTitle,
                average: average(item.percentages)
            };
        }).sort(function (left, right) {
            return right.average - left.average;
        });

        const latestAttempt = attempts.slice().sort(function (left, right) {
            return (parseDateValue(right.finishedAt) || 0) - (parseDateValue(left.finishedAt) || 0);
        })[0] || null;

        return {
            attemptCount: attempts.length,
            averagePercentage: average(attempts.map(function (attempt) {
                return attempt.percentage;
            })),
            latestAttempt: latestAttempt,
            bestSubjects: subjectRows.slice(0, 3),
            weakSubjects: subjectRows.slice(-3).reverse()
        };
    }

    function buildSubjectListMarkup(list, emptyMessage, label) {
        if (!list.length) {
            return renderEmptyState(emptyMessage);
        }

        return list.map(function (item, index) {
            return '<div class="summary-row"><span class="mini-badge">' + escapeHtml((label || 'Item') + ' ' + (index + 1)) + '</span><div><strong>' + escapeHtml(item.subjectTitle) + '</strong><div class="muted">' + escapeHtml(item.courseTitle) + '</div></div><strong>' + escapeHtml(item.average + '%') + '</strong></div>';
        }).join('');
    }

    function downloadCertificate(attempt) {
        const svg = [
            '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">',
            '<rect width="1600" height="900" fill="#f4f4f4" />',
            '<rect x="40" y="40" width="1520" height="820" fill="none" stroke="#111111" stroke-width="10" />',
            '<rect x="74" y="74" width="1452" height="752" fill="none" stroke="#555555" stroke-width="2" />',
            '<text x="800" y="170" font-size="36" text-anchor="middle" fill="#4a4a4a" font-family="Segoe UI, Arial">E-LEARN FRONT</text>',
            '<text x="800" y="260" font-size="62" text-anchor="middle" fill="#111111" font-family="Segoe UI, Arial" font-weight="700">Certificate of Achievement</text>',
            '<text x="800" y="340" font-size="28" text-anchor="middle" fill="#555555" font-family="Segoe UI, Arial">This certificate is presented to</text>',
            '<text x="800" y="430" font-size="54" text-anchor="middle" fill="#111111" font-family="Segoe UI, Arial" font-weight="700">' + escapeHtml(attempt.studentName) + '</text>',
            '<text x="800" y="505" font-size="28" text-anchor="middle" fill="#555555" font-family="Segoe UI, Arial">for successfully completing the quiz in</text>',
            '<text x="800" y="570" font-size="40" text-anchor="middle" fill="#111111" font-family="Segoe UI, Arial" font-weight="700">' + escapeHtml(attempt.subjectTitle) + '</text>',
            '<text x="800" y="635" font-size="26" text-anchor="middle" fill="#555555" font-family="Segoe UI, Arial">Course: ' + escapeHtml(attempt.courseTitle) + ' | Score: ' + escapeHtml(attempt.score + '/' + attempt.total + ' (' + attempt.percentage + '%)') + '</text>',
            '<text x="800" y="690" font-size="24" text-anchor="middle" fill="#555555" font-family="Segoe UI, Arial">Issued on ' + escapeHtml(formatDate(attempt.finishedAt)) + '</text>',
            '<line x1="260" y1="770" x2="640" y2="770" stroke="#111111" stroke-width="2" />',
            '<line x1="960" y1="770" x2="1340" y2="770" stroke="#111111" stroke-width="2" />',
            '<text x="450" y="805" font-size="24" text-anchor="middle" fill="#555555" font-family="Segoe UI, Arial">Student Signature</text>',
            '<text x="1150" y="805" font-size="24" text-anchor="middle" fill="#555555" font-family="Segoe UI, Arial">Academic Controller</text>',
            '</svg>'
        ].join('');

        const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'E-LEARN-FRONT-Certificate-' + attempt.studentName.replace(/\s+/g, '-') + '.svg';
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    }

    function renderLandingPage() {
        const courseCount = window.ELEARN_DATA.courses.length;
        const subjectCount = window.ELEARN_DATA.courses.reduce(function (total, course) {
            return total + course.subjects.length;
        }, 0);
        const questionCount = subjectCount * window.ELEARN_DATA.questionTemplates.length;

        setText('landingCourseCount', String(courseCount));
        setText('landingSubjectCount', String(subjectCount));
        setText('landingQuestionCount', String(questionCount));

        setHtml('landingCourseGrid', window.ELEARN_DATA.courses.map(function (course) {
            const available = course.subjects.filter(function (subject) {
                return subject.status === 'available';
            });

            return '<article class="subject-card">' +
                '<div class="subject-meta"><span class="status-pill available">' + escapeHtml(course.title) + '</span><span class="muted">' + escapeHtml(course.subtitle) + '</span></div>' +
                '<h3 class="title-sm">' + escapeHtml(course.title + ' Program') + '</h3>' +
                '<p class="muted">' + escapeHtml(course.description) + '</p>' +
                '<div class="tag-cloud">' + available.map(function (subject) {
                    return '<span class="tag">' + escapeHtml(subject.title) + '</span>';
                }).join('') + '</div>' +
                '<div class="card-actions"><a class="button" href="' + pathTo('register.html') + '">Join As Student</a></div>' +
                '</article>';
        }).join(''));
    }

    async function initRegisterPage() {
        const session = await getSession();
        syncAuthButtons(session);

        if (session && session.role === 'student') {
            window.location.href = pathTo('dashboard.html');
            return;
        }

        fillCourseOptions('registerCourse', '11th');

        const form = document.getElementById('registerForm');
        if (!form) {
            return;
        }

        form.addEventListener('submit', async function (event) {
            event.preventDefault();
            clearMessage('registerMessage');

            const name = document.getElementById('registerName').value.trim();
            const email = document.getElementById('registerEmail').value.trim().toLowerCase();
            const password = document.getElementById('registerPassword').value;
            const confirmPassword = document.getElementById('registerConfirmPassword').value;
            const courseKey = document.getElementById('registerCourse').value;

            if (!name || !email || !password || !confirmPassword || !courseKey) {
                showMessage('registerMessage', 'Please complete all registration fields.', 'error');
                return;
            }

            if (password !== confirmPassword) {
                showMessage('registerMessage', 'The password and confirm password fields do not match.', 'error');
                return;
            }

            try {
                await api('register_student', {
                    method: 'POST',
                    body: {
                        name: name,
                        email: email,
                        password: password,
                        courseKey: courseKey
                    }
                });

                sessionCache = undefined;
                showMessage('registerMessage', 'Registration completed successfully. Redirecting to your dashboard now.', 'success');
                window.setTimeout(function () {
                    window.location.href = pathTo('dashboard.html');
                }, 800);
            } catch (error) {
                showMessage('registerMessage', error.message, 'error');
            }
        });
    }

    async function initStudentLoginPage() {
        const session = await getSession();
        syncAuthButtons(session);

        if (session && session.role === 'student') {
            window.location.href = pathTo('dashboard.html');
            return;
        }

        const form = document.getElementById('studentLoginForm');
        if (!form) {
            return;
        }

        form.addEventListener('submit', async function (event) {
            event.preventDefault();
            clearMessage('studentLoginMessage');

            const email = document.getElementById('studentLoginEmail').value.trim().toLowerCase();
            const password = document.getElementById('studentLoginPassword').value;

            try {
                await api('login_student', {
                    method: 'POST',
                    body: {
                        email: email,
                        password: password
                    }
                });

                sessionCache = undefined;
                showMessage('studentLoginMessage', 'Login successful. Opening your student dashboard.', 'success');
                window.setTimeout(function () {
                    window.location.href = pathTo('dashboard.html');
                }, 700);
            } catch (error) {
                showMessage('studentLoginMessage', error.message, 'error');
            }
        });
    }

    async function initAdminLoginPage() {
        const session = await getSession();
        syncAuthButtons(session);

        if (session && session.role === 'admin') {
            window.location.href = pathTo('admin/index.html');
            return;
        }

        setText('defaultAdminEmail', DEFAULT_ADMIN.email);
        setText('defaultAdminPassword', DEFAULT_ADMIN.password);

        const form = document.getElementById('adminLoginForm');
        if (!form) {
            return;
        }

        form.addEventListener('submit', async function (event) {
            event.preventDefault();
            clearMessage('adminLoginMessage');

            const email = document.getElementById('adminLoginEmail').value.trim().toLowerCase();
            const password = document.getElementById('adminLoginPassword').value;

            try {
                await api('login_admin', {
                    method: 'POST',
                    body: {
                        email: email,
                        password: password
                    }
                });

                sessionCache = undefined;
                showMessage('adminLoginMessage', 'Admin login successful. Opening the control panel.', 'success');
                window.setTimeout(function () {
                    window.location.href = pathTo('admin/index.html');
                }, 700);
            } catch (error) {
                showMessage('adminLoginMessage', error.message, 'error');
            }
        });
    }

    function buildSubjectAttemptMap(attempts) {
        const attemptMap = {};

        attempts.forEach(function (attempt) {
            const key = attempt.courseKey + '::' + attempt.subjectKey;
            attemptMap[key] = (attemptMap[key] || 0) + 1;
        });

        return attemptMap;
    }

    function renderCourseCards(course, attempts) {
        const attemptMap = buildSubjectAttemptMap(attempts || []);
        const available = course.subjects.filter(function (subject) {
            return subject.status === 'available';
        });
        const upcoming = course.subjects.filter(function (subject) {
            return subject.status === 'upcoming';
        });

        setHtml('availableSubjects', available.map(function (subject) {
            const attemptCount = attemptMap[course.id + '::' + subject.id] || 0;
            const attemptLabel = attemptCount === 0 ? '0/2 Attempts Used' : attemptCount + '/2 Attempts Used';
            const actionMarkup = attemptCount >= 2
                ? '<button class="ghost-button" type="button" disabled>Attempt Limit Reached</button>'
                : '<a class="button" href="' + pathTo('quiz.html') + '?course=' + encodeURIComponent(course.id) + '&subject=' + encodeURIComponent(subject.id) + '">' + (attemptCount === 1 ? 'Final Retake' : 'Start Quiz') + '</a>';

            return '<article class="subject-card">' +
                '<div class="subject-meta"><span class="status-pill available">Available</span><span class="pill">' + escapeHtml(attemptLabel) + '</span></div>' +
                '<h3 class="title-sm">' + escapeHtml(subject.title) + '</h3>' +
                '<p class="muted">' + escapeHtml(subject.overview) + '</p>' +
                '<div class="stack-sm">' +
                '<div class="muted"><strong>Meaning:</strong> ' + escapeHtml(subject.meaning) + '</div>' +
                '<div class="muted"><strong>Main Focus:</strong> ' + escapeHtml(subject.coreFocus) + '</div>' +
                '<div class="muted"><strong>Future Use:</strong> ' + escapeHtml(subject.futurePath) + '</div>' +
                '</div>' +
                '<div class="tag-cloud">' + subject.tags.map(function (tag) {
                    return '<span class="tag">' + escapeHtml(tag) + '</span>';
                }).join('') + '<span class="tag">Random 10 Questions</span><span class="tag">3 Easy</span><span class="tag">4 Moderate</span><span class="tag">3 Hard</span></div>' +
                '<div class="subject-actions">' + actionMarkup + '</div>' +
                '</article>';
        }).join(''));

        setHtml('upcomingSubjects', upcoming.map(function (subject) {
            return '<article class="subject-card">' +
                '<div class="subject-meta"><span class="status-pill upcoming">Upcoming</span><span class="pill">Launch Soon</span></div>' +
                '<h3 class="title-sm">' + escapeHtml(subject.title) + '</h3>' +
                '<p class="muted">' + escapeHtml(subject.overview) + '</p>' +
                '<div class="stack-sm">' +
                '<div class="muted"><strong>Meaning:</strong> ' + escapeHtml(subject.meaning) + '</div>' +
                '<div class="muted"><strong>Main Focus:</strong> ' + escapeHtml(subject.coreFocus) + '</div>' +
                '<div class="muted"><strong>Outcome:</strong> ' + escapeHtml(subject.outcome) + '</div>' +
                '</div>' +
                '<div class="tag-cloud">' + subject.tags.map(function (tag) {
                    return '<span class="tag">' + escapeHtml(tag) + '</span>';
                }).join('') + '</div>' +
                '<div class="subject-actions"><button class="ghost-button" type="button" disabled>Upcoming Subject</button></div>' +
                '</article>';
        }).join(''));

        setHtml('resourceCards', course.resources.map(function (resource) {
            return '<article class="resource-card stack-sm">' +
                '<span class="eyebrow">' + escapeHtml(resource.type) + '</span>' +
                '<h3 class="title-sm">' + escapeHtml(resource.title) + '</h3>' +
                '<p class="muted">' + escapeHtml(resource.description) + '</p>' +
                '</article>';
        }).join(''));
    }

    function renderStudentMetrics(student, insights, course) {
        const band = getPerformanceBand(insights.averagePercentage);
        const metrics = [
            {
                label: 'Registered Course',
                value: course.title,
                note: 'Your primary course remains linked to your account.'
            },
            {
                label: 'Quizzes Attempted',
                value: String(insights.attemptCount),
                note: 'Every completed paper is stored in your private result history.'
            },
            {
                label: 'Overall Average',
                value: insights.averagePercentage + '%',
                note: band.label + ' performance band'
            },
            {
                label: 'Latest Quiz',
                value: insights.latestAttempt ? insights.latestAttempt.subjectTitle : 'No quiz yet',
                note: insights.latestAttempt ? formatDateTime(insights.latestAttempt.finishedAt) : 'Attempt an available subject to unlock analysis.'
            }
        ];

        setHtml('dashboardMetrics', metrics.map(function (metric) {
            return '<article class="metric-card"><div class="metric-value">' + escapeHtml(metric.value) + '</div><h3 class="title-sm">' + escapeHtml(metric.label) + '</h3><div class="metric-foot">' + escapeHtml(metric.note) + '</div></article>';
        }).join(''));
    }

    function renderStudentLeaderboard(entries, studentId) {
        if (!entries.length) {
            setHtml('courseLeaderboard', renderEmptyState('Leaderboard entries will appear after quizzes are submitted for this course.'));
            return;
        }

        setHtml('courseLeaderboard', entries.map(function (entry) {
            const suffix = entry.studentId === studentId ? ' (You)' : '';
            return '<div class="leaderboard-row"><span class="rank-badge">#' + escapeHtml(entry.rank) + '</span><div><strong>' + escapeHtml(entry.studentName + suffix) + '</strong><div class="muted">Course leaderboard</div></div><strong>' + escapeHtml(entry.percentage + '%') + '</strong></div>';
        }).join(''));
    }

    function renderRescheduleTable(requests) {
        const target = document.getElementById('rescheduleTableBody');
        if (!target) {
            return;
        }

        if (!requests.length) {
            target.innerHTML = '<tr><td colspan="6">No reschedule requests sent yet.</td></tr>';
            return;
        }

        target.innerHTML = requests.map(function (item) {
            return '<tr>' +
                '<td><strong>' + escapeHtml(item.subjectTitle) + '</strong><div class="muted">' + escapeHtml(item.courseTitle) + '</div></td>' +
                '<td>' + escapeHtml(item.preferredDay) + '</td>' +
                '<td>' + escapeHtml(item.preferredTime) + '</td>' +
                '<td>' + buildStatusMarkup(item.status) + '</td>' +
                '<td>' + escapeHtml(item.reason) + '</td>' +
                '<td>' + escapeHtml(item.adminNote || 'Waiting for admin review.') + '</td>' +
                '</tr>';
        }).join('');
    }

    function renderHelpTable(tickets) {
        const target = document.getElementById('helpTableBody');
        if (!target) {
            return;
        }

        if (!tickets.length) {
            target.innerHTML = '<tr><td colspan="5">No help tickets yet.</td></tr>';
            return;
        }

        target.innerHTML = tickets.map(function (ticket) {
            return '<tr>' +
                '<td>' + escapeHtml(ticket.category) + '</td>' +
                '<td>' + escapeHtml(ticket.message) + '</td>' +
                '<td>' + buildStatusMarkup(ticket.status) + '</td>' +
                '<td>' + escapeHtml(ticket.resolution || 'Support team will review this shortly.') + '</td>' +
                '<td>' + escapeHtml(formatDateTime(ticket.createdAt)) + '</td>' +
                '</tr>';
        }).join('');
    }

    async function initDashboardPage() {
        const student = await requireRole('student');
        if (!student) {
            return;
        }

        let selectedCourseKey = new URLSearchParams(window.location.search).get('course') || student.courseKey || window.ELEARN_DATA.courses[0].id;
        let dashboardData = null;

        const toggleButton = document.getElementById('toggleCoursePanel');
        const slidePanel = document.getElementById('courseSlidePanel');
        if (toggleButton && slidePanel) {
            toggleButton.addEventListener('click', function () {
                slidePanel.classList.toggle('open');
            });
        }

        function syncUrl() {
            const url = new URL(window.location.href);
            url.searchParams.set('course', selectedCourseKey);
            window.history.replaceState({}, '', url.toString());
        }

        function renderCourseSelectors() {
            const sidebar = document.getElementById('courseSidebar');
            const slideList = document.getElementById('slideCourseList');
            const markup = window.ELEARN_DATA.courses.map(function (course) {
                const active = course.id === selectedCourseKey ? ' active' : '';
                return '<button class="course-button' + active + '" type="button" data-course-key="' + escapeHtml(course.id) + '">' + escapeHtml(course.title) + '</button>';
            }).join('');
            const chipMarkup = window.ELEARN_DATA.courses.map(function (course) {
                const active = course.id === selectedCourseKey ? ' active' : '';
                return '<button class="course-chip' + active + '" type="button" data-course-chip="' + escapeHtml(course.id) + '">' + escapeHtml(course.title) + '</button>';
            }).join('');

            if (sidebar) {
                sidebar.innerHTML = markup;
                sidebar.querySelectorAll('[data-course-key]').forEach(function (button) {
                    button.addEventListener('click', function () {
                        selectedCourseKey = button.dataset.courseKey;
                        syncUrl();
                        loadDashboard();
                    });
                });
            }

            if (slideList) {
                slideList.innerHTML = chipMarkup;
                slideList.querySelectorAll('[data-course-chip]').forEach(function (button) {
                    button.addEventListener('click', function () {
                        selectedCourseKey = button.dataset.courseChip;
                        syncUrl();
                        loadDashboard();
                    });
                });
            }
        }

        function renderDashboard() {
            const course = getCourse(selectedCourseKey);
            const insights = buildStudentInsights(dashboardData.attempts || []);

            setText('dashboardStudentName', student.name);
            setText('dashboardStudentCourse', getCourseTitle(student.courseKey || selectedCourseKey));
            setText('selectedCourseTitle', course.title);
            setText('selectedCourseSubtitle', course.subtitle);
            setText('selectedCourseDescription', course.description);

            renderCourseSelectors();
            renderCourseCards(course, dashboardData.attempts || []);
            renderStudentMetrics(student, insights, course);
            renderStudentLeaderboard(dashboardData.courseLeaderboard || [], student.id);
            setHtml('bestSubjectList', buildSubjectListMarkup(insights.bestSubjects, 'Your best subjects will appear after you attempt a few quizzes.', 'Best'));
            setHtml('weakSubjectList', buildSubjectListMarkup(insights.weakSubjects, 'Your weak-subject analysis will appear after you attempt a few quizzes.', 'Focus'));

            fillCourseOptions('rescheduleCourse', selectedCourseKey);
            const availableSubjects = fillSubjectOptions('rescheduleSubject', selectedCourseKey, null, { availableOnly: true });
            if (availableSubjects.length) {
                document.getElementById('rescheduleSubject').value = availableSubjects[0].id;
            }

            renderRescheduleTable(dashboardData.reschedules || []);
            renderHelpTable(dashboardData.helpTickets || []);
        }

        async function loadDashboard() {
            try {
                dashboardData = await api('student_dashboard', {
                    query: {
                        course: selectedCourseKey
                    }
                });
                renderDashboard();
            } catch (error) {
                showToast(error.message);
            }
        }

        const rescheduleCourseSelect = document.getElementById('rescheduleCourse');
        if (rescheduleCourseSelect) {
            rescheduleCourseSelect.addEventListener('change', function () {
                const subjects = fillSubjectOptions('rescheduleSubject', rescheduleCourseSelect.value, null, { availableOnly: true });
                if (subjects.length) {
                    document.getElementById('rescheduleSubject').value = subjects[0].id;
                }
            });
        }

        const rescheduleForm = document.getElementById('rescheduleForm');
        if (rescheduleForm) {
            rescheduleForm.addEventListener('submit', async function (event) {
                event.preventDefault();
                clearMessage('rescheduleMessage');

                const courseKey = document.getElementById('rescheduleCourse').value;
                const subjectKey = document.getElementById('rescheduleSubject').value;
                const preferredDay = document.getElementById('rescheduleDay').value;
                const preferredTime = document.getElementById('rescheduleTime').value;
                const reason = document.getElementById('rescheduleReason').value.trim();
                const course = getCourse(courseKey);
                const subject = getSubject(courseKey, subjectKey);

                if (!course || !subject || !preferredDay || !preferredTime || !reason) {
                    showMessage('rescheduleMessage', 'Please complete the reschedule request.', 'error');
                    return;
                }

                try {
                    const payload = await api('save_reschedule', {
                        method: 'POST',
                        body: {
                            courseKey: courseKey,
                            courseTitle: course.title,
                            subjectKey: subjectKey,
                            subjectTitle: subject.title,
                            preferredDay: preferredDay,
                            preferredTime: preferredTime,
                            reason: reason
                        }
                    });

                    showMessage('rescheduleMessage', payload.message, 'success');
                    document.getElementById('rescheduleReason').value = '';
                    document.getElementById('rescheduleDay').value = '';
                    document.getElementById('rescheduleTime').value = '';
                    renderRescheduleTable(payload.requests || []);
                } catch (error) {
                    showMessage('rescheduleMessage', error.message, 'error');
                }
            });
        }

        const helpForm = document.getElementById('helpForm');
        if (helpForm) {
            helpForm.addEventListener('submit', async function (event) {
                event.preventDefault();
                clearMessage('helpMessage');

                const category = document.getElementById('helpCategory').value;
                const message = document.getElementById('helpQuery').value.trim();

                if (!category || !message) {
                    showMessage('helpMessage', 'Please choose a category and describe your query.', 'error');
                    return;
                }

                try {
                    const payload = await api('save_help_ticket', {
                        method: 'POST',
                        body: {
                            category: category,
                            message: message
                        }
                    });

                    showMessage('helpMessage', payload.message, 'success');
                    document.getElementById('helpCategory').value = '';
                    document.getElementById('helpQuery').value = '';
                    renderHelpTable(payload.tickets || []);
                } catch (error) {
                    showMessage('helpMessage', error.message, 'error');
                }
            });
        }

        await loadDashboard();
    }

    function normalizeBankQuestions(questions) {
        return questions.map(function (question) {
            const optionMap = { A: 0, B: 1, C: 2, D: 3 };
            return {
                id: 'bank-' + question.id,
                prompt: question.prompt,
                options: question.options.slice(0, 4),
                correctIndex: optionMap[question.correctOption] || 0,
                explanation: question.explanation,
                difficulty: question.difficulty,
                source: 'admin'
            };
        });
    }

    function composeQuestionSet(courseKey, subjectKey, bankQuestions, options) {
        const settings = options || {};
        const generatedBank = window.ELEARN_DATA.buildQuestionSet(courseKey, subjectKey).map(function (question) {
            return Object.assign({ source: 'generator' }, question);
        });
        const desiredCounts = { Easy: 3, Moderate: 4, Hard: 3 };
        const finalQuestions = [];
        const usedPrompts = new Set();

        ['Easy', 'Moderate', 'Hard'].forEach(function (difficulty) {
            const bankGroup = shuffleArray(bankQuestions.filter(function (question) {
                return question.difficulty === difficulty;
            }));
            const fallbackGroup = shuffleArray(generatedBank.filter(function (question) {
                return question.difficulty === difficulty;
            }));

            bankGroup.forEach(function (question) {
                const currentCount = finalQuestions.filter(function (item) {
                    return item.difficulty === difficulty;
                }).length;

                if (currentCount >= desiredCounts[difficulty] || usedPrompts.has(question.prompt)) {
                    return;
                }

                usedPrompts.add(question.prompt);
                finalQuestions.push(question);
            });

            fallbackGroup.forEach(function (question) {
                const currentCount = finalQuestions.filter(function (item) {
                    return item.difficulty === difficulty;
                }).length;

                if (currentCount >= desiredCounts[difficulty] || usedPrompts.has(question.prompt)) {
                    return;
                }

                usedPrompts.add(question.prompt);
                finalQuestions.push(question);
            });
        });

        shuffleArray(bankQuestions.concat(generatedBank)).forEach(function (question) {
            if (finalQuestions.length >= 10 || usedPrompts.has(question.prompt)) {
                return;
            }

            usedPrompts.add(question.prompt);
            finalQuestions.push(question);
        });

        let selected = finalQuestions.slice(0, 10);

        if (settings.shuffleQuestionOrder) {
            selected = shuffleArray(selected);
        }

        if (settings.shuffleOptionOrder) {
            selected = selected.map(function (question) {
                return shuffleQuestionOptions(question);
            });
        }

        return selected;
    }

    async function initQuizPage() {
        const student = await requireRole('student');
        if (!student) {
            return;
        }

        const params = new URLSearchParams(window.location.search);
        const courseKey = params.get('course');
        const subjectKey = params.get('subject');
        const course = getCourse(courseKey);
        const subject = course ? getSubject(course.id, subjectKey) : null;

        if (!course || !subject || subject.status !== 'available') {
            window.location.href = pathTo('dashboard.html');
            return;
        }

        let dashboardData = null;
        try {
            dashboardData = await api('student_dashboard', {
                query: {
                    course: course.id
                }
            });
        } catch (error) {
            showToast(error.message);
            window.location.href = pathTo('dashboard.html');
            return;
        }

        const subjectAttempts = (dashboardData.attempts || []).filter(function (attempt) {
            return attempt.courseKey === course.id && attempt.subjectKey === subject.id;
        });
        const attemptCount = subjectAttempts.length;
        const isRetake = attemptCount === 1;

        let bankQuestions = [];
        try {
            const bankPayload = await api('questions', {
                query: {
                    course: course.id,
                    subject: subject.id
                }
            });
            bankQuestions = normalizeBankQuestions(bankPayload.questions || []);
        } catch (error) {
            bankQuestions = [];
        }

        setText('quizCourseTitle', course.title);
        setText('quizSubjectTitle', subject.title);
        setText('quizSubjectOverview', subject.overview);

        setHtml('difficultyGuide', window.ELEARN_DATA.difficultyGuides.map(function (guide) {
            return '<article class="resource-card difficulty-card stack-sm"><span class="difficulty-pill difficulty-' + escapeHtml(guide.label.toLowerCase()) + '">' + escapeHtml(guide.label) + '</span><p class="muted">' + escapeHtml(guide.description) + '</p></article>';
        }).join(''));

        const startButton = document.getElementById('launchQuizButton');
        if (attemptCount >= 2) {
            setHtml('quizInstructionList', [
                'Maximum attempts reached for this subject.',
                'Only two total attempts are allowed for each available subject.',
                'Please return to the dashboard to review your stored results.'
            ].map(function (item) {
                return '<li>' + escapeHtml(item) + '</li>';
            }).join(''));

            if (startButton) {
                startButton.textContent = 'Attempt Limit Reached';
                startButton.disabled = true;
            }

            return;
        }

        const questions = composeQuestionSet(course.id, subject.id, bankQuestions, {
            shuffleQuestionOrder: isRetake,
            shuffleOptionOrder: isRetake
        });

        setHtml('quizInstructionList', [
            'Each attempt draws a random paper of 10 questions from a larger subject question bank.',
            'This paper contains 10 questions with 3 Easy, 4 Moderate, and 3 Hard items.',
            'Easy questions test direct meaning, Moderate questions test application, and Hard questions test integrated understanding.',
            isRetake ? 'This is your final allowed retake. Both question order and answer options are shuffled for this attempt.' : 'This is your first attempt. One retake is allowed after submission if needed.',
            'You will see one question at a time with Previous, Next, Clear Response, and Submit controls.',
            'Red circles show not attempted questions and green circles show attempted questions.',
            'A 10 second secure countdown appears before the quiz starts and the main timer runs for 30 minutes.',
            'Changing the browser tab triggers a warning, and after 2 warnings the quiz is auto-submitted.',
            'The quiz also auto-submits when the 30 minute timer ends.',
            'Read each question carefully before proceeding to the next one.'
        ].map(function (item) {
            return '<li>' + escapeHtml(item) + '</li>';
        }).join(''));

        if (startButton) {
            startButton.textContent = isRetake ? 'Start Final Retake' : 'Start Secure Quiz';
        }

        const state = {
            answers: questions.map(function () { return null; }),
            currentIndex: 0,
            warnings: 0,
            timeLeft: QUIZ_DURATION_SECONDS,
            started: false,
            startedAt: '',
            submitted: false,
            submitting: false,
            timerRef: 0,
            countdownRef: 0
        };

        function renderDifficultyAttemptBreakdown() {
            const target = document.getElementById('difficultyAttemptBreakdown');
            if (!target) {
                return;
            }

            const rows = ['Easy', 'Moderate', 'Hard'].map(function (difficulty) {
                const indexes = questions.map(function (question, index) {
                    return question.difficulty === difficulty ? index : -1;
                }).filter(function (index) {
                    return index >= 0;
                });

                const answered = indexes.filter(function (index) {
                    return state.answers[index] !== null;
                }).length;

                return {
                    label: difficulty,
                    answered: answered,
                    total: indexes.length
                };
            });

            target.innerHTML = rows.map(function (row) {
                return '<article class="metric-card"><div class="metric-value">' + escapeHtml(row.answered + '/' + row.total) + '</div><h3 class="title-sm">' + escapeHtml(row.label) + '</h3><div class="metric-foot">' + escapeHtml(getDifficultyDescription(row.label)) + '</div></article>';
            }).join('');
        }

        function renderPalette() {
            const target = document.getElementById('questionPalette');
            if (!target) {
                return;
            }

            target.innerHTML = questions.map(function (question, index) {
                const attempted = state.answers[index] !== null ? ' attempted' : '';
                const current = state.currentIndex === index ? ' current' : '';
                return '<button class="question-pill' + attempted + current + '" type="button" data-question-index="' + index + '" title="' + escapeHtml('Question ' + (index + 1) + ' - ' + question.difficulty) + '">' + (index + 1) + '</button>';
            }).join('');

            target.querySelectorAll('[data-question-index]').forEach(function (button) {
                button.addEventListener('click', function () {
                    state.currentIndex = Number(button.dataset.questionIndex);
                    renderQuestion();
                });
            });
        }

        function updateCounters() {
            const answeredCount = state.answers.filter(function (answer) {
                return answer !== null;
            }).length;
            const progress = Math.round((answeredCount / questions.length) * 100);

            setText('quizTimerValue', formatTimer(state.timeLeft));
            setText('quizWarningValue', state.warnings + '/' + WARNING_LIMIT);
            setText('quizAnsweredValue', answeredCount + '/' + questions.length);
            setText('quizProgressText', answeredCount + ' of ' + questions.length + ' answered (' + progress + '% complete)');

            const progressFill = document.getElementById('quizProgressFill');
            if (progressFill) {
                progressFill.style.width = progress + '%';
            }

            renderDifficultyAttemptBreakdown();
        }

        function renderQuestion() {
            const question = questions[state.currentIndex];
            const selected = state.answers[state.currentIndex];

            setText('questionCounter', 'Question ' + (state.currentIndex + 1) + ' of ' + questions.length);
            setText('questionPrompt', question.prompt);
            setText('questionDifficulty', question.difficulty + ' Level');
            setText('questionDifficultyNote', getDifficultyDescription(question.difficulty));

            const difficultyBadge = document.getElementById('questionDifficulty');
            if (difficultyBadge) {
                difficultyBadge.className = 'difficulty-pill difficulty-' + question.difficulty.toLowerCase();
            }

            const optionGrid = document.getElementById('optionGrid');
            if (optionGrid) {
                optionGrid.innerHTML = question.options.map(function (option, index) {
                    const selectedClass = selected === index ? ' selected' : '';
                    return '<button class="option-card' + selectedClass + '" type="button" data-option-index="' + index + '"><span class="option-marker">' + escapeHtml(String.fromCharCode(65 + index)) + '</span><span>' + escapeHtml(option) + '</span></button>';
                }).join('');

                optionGrid.querySelectorAll('[data-option-index]').forEach(function (button) {
                    button.addEventListener('click', function () {
                        state.answers[state.currentIndex] = Number(button.dataset.optionIndex);
                        updateCounters();
                        renderQuestion();
                    });
                });
            }

            const previous = document.getElementById('quizPrevious');
            const next = document.getElementById('quizNext');
            const clear = document.getElementById('clearResponse');

            if (previous) {
                previous.disabled = state.currentIndex === 0;
            }
            if (next) {
                next.disabled = state.currentIndex === questions.length - 1;
            }
            if (clear) {
                clear.disabled = selected === null;
            }

            renderPalette();
        }

        async function submitQuiz(reason) {
            if (state.submitted || state.submitting) {
                return;
            }

            state.submitting = true;
            window.clearInterval(state.timerRef);
            window.clearInterval(state.countdownRef);

            const review = questions.map(function (question, index) {
                const selectedIndex = state.answers[index];
                return {
                    prompt: question.prompt,
                    selectedIndex: selectedIndex,
                    selectedText: selectedIndex === null ? 'Not attempted' : question.options[selectedIndex],
                    correctIndex: question.correctIndex,
                    correctText: question.options[question.correctIndex],
                    isCorrect: selectedIndex === question.correctIndex,
                    explanation: question.explanation,
                    difficulty: question.difficulty
                };
            });

            const score = review.filter(function (item) {
                return item.isCorrect;
            }).length;
            const answeredCount = state.answers.filter(function (answer) {
                return answer !== null;
            }).length;

            try {
                const payload = await api('submit_attempt', {
                    method: 'POST',
                    body: {
                        courseKey: course.id,
                        courseTitle: course.title,
                        subjectKey: subject.id,
                        subjectTitle: subject.title,
                        score: score,
                        total: questions.length,
                        percentage: Math.round((score / questions.length) * 100),
                        warnings: state.warnings,
                        answeredCount: answeredCount,
                        submitReason: reason,
                        startedAt: state.startedAt,
                        finishedAt: new Date().toISOString(),
                        timeSpent: QUIZ_DURATION_SECONDS - state.timeLeft,
                        review: review
                    }
                });

                state.submitted = true;
                sessionStorage.setItem(LAST_ATTEMPT_KEY, payload.attemptId);
                window.location.href = pathTo('result.html') + '?attempt=' + encodeURIComponent(payload.attemptId);
            } catch (error) {
                state.submitting = false;
                showToast(error.message);
            }
        }

        function startQuiz() {
            state.started = true;
            state.startedAt = new Date().toISOString();
            document.getElementById('quizInstructionPanel').classList.add('is-hidden');
            document.getElementById('quizWorkspace').classList.remove('is-hidden');
            updateCounters();
            renderQuestion();

            state.timerRef = window.setInterval(function () {
                state.timeLeft -= 1;
                updateCounters();
                if (state.timeLeft <= 0) {
                    submitQuiz('Auto-submitted after the 30 minute timer ended.');
                }
            }, 1000);
        }

        const countdownOverlay = document.getElementById('countdownOverlay');
        const countdownNumber = document.getElementById('countdownNumber');
        if (startButton && countdownOverlay && countdownNumber) {
            startButton.addEventListener('click', function () {
                startButton.disabled = true;
                let countdown = 10;
                countdownNumber.textContent = '10';
                countdownOverlay.classList.remove('is-hidden');

                state.countdownRef = window.setInterval(function () {
                    countdown -= 1;
                    countdownNumber.textContent = String(Math.max(0, countdown));
                    if (countdown <= 0) {
                        window.clearInterval(state.countdownRef);
                        countdownOverlay.classList.add('is-hidden');
                        startQuiz();
                    }
                }, 1000);
            });
        }

        const previousButton = document.getElementById('quizPrevious');
        const nextButton = document.getElementById('quizNext');
        const clearButton = document.getElementById('clearResponse');
        const submitButton = document.getElementById('quizSubmit');
        const jumpButton = document.getElementById('jumpUnanswered');

        if (previousButton) {
            previousButton.addEventListener('click', function () {
                if (state.currentIndex > 0) {
                    state.currentIndex -= 1;
                    renderQuestion();
                }
            });
        }

        if (nextButton) {
            nextButton.addEventListener('click', function () {
                if (state.currentIndex < questions.length - 1) {
                    state.currentIndex += 1;
                    renderQuestion();
                }
            });
        }

        if (clearButton) {
            clearButton.addEventListener('click', function () {
                state.answers[state.currentIndex] = null;
                updateCounters();
                renderQuestion();
            });
        }

        if (jumpButton) {
            jumpButton.addEventListener('click', function () {
                const firstUnanswered = state.answers.findIndex(function (answer) {
                    return answer === null;
                });

                if (firstUnanswered === -1) {
                    showToast('All questions already have responses.');
                    return;
                }

                state.currentIndex = firstUnanswered;
                renderQuestion();
            });
        }

        if (submitButton) {
            submitButton.addEventListener('click', function () {
                submitQuiz('Submitted by student after review.');
            });
        }

        document.addEventListener('keydown', function (event) {
            if (!state.started || state.submitted || state.submitting) {
                return;
            }

            if (event.key >= '1' && event.key <= '4') {
                state.answers[state.currentIndex] = Number(event.key) - 1;
                updateCounters();
                renderQuestion();
            } else if (event.key === 'ArrowRight') {
                if (state.currentIndex < questions.length - 1) {
                    state.currentIndex += 1;
                    renderQuestion();
                }
            } else if (event.key === 'ArrowLeft') {
                if (state.currentIndex > 0) {
                    state.currentIndex -= 1;
                    renderQuestion();
                }
            }
        });

        document.addEventListener('visibilitychange', function () {
            if (!state.started || state.submitted || state.submitting || !document.hidden) {
                return;
            }

            state.warnings += 1;
            updateCounters();

            if (state.warnings >= WARNING_LIMIT) {
                showToast('Second tab switch detected. Auto-submitting the quiz now.');
                submitQuiz('Auto-submitted after 2 tab-switch warnings.');
            } else {
                showToast('Warning 1 of 2: stay on the quiz page to continue the secure test.');
            }
        });
    }

    async function initResultPage() {
        const student = await requireRole('student');
        if (!student) {
            return;
        }

        const params = new URLSearchParams(window.location.search);
        const attemptId = params.get('attempt') || sessionStorage.getItem(LAST_ATTEMPT_KEY);

        try {
            const attemptPayload = await api('attempt', {
                query: attemptId ? { attemptId: attemptId } : { latest: '1' }
            });
            const attempt = attemptPayload.attempt;
            const leaderboard = attemptPayload.subjectLeaderboard || [];
            sessionStorage.setItem(LAST_ATTEMPT_KEY, attempt.attemptId);

            const dashboardData = await api('student_dashboard', {
                query: {
                    course: attempt.courseKey
                }
            });
            const insights = buildStudentInsights(dashboardData.attempts || []);
            const subjectAttempts = (dashboardData.attempts || []).filter(function (item) {
                return item.courseKey === attempt.courseKey && item.subjectKey === attempt.subjectKey;
            }).sort(function (left, right) {
                return (parseDateValue(left.finishedAt) || 0) - (parseDateValue(right.finishedAt) || 0);
            });
            const currentAttemptNumber = Math.max(1, subjectAttempts.findIndex(function (item) {
                return item.attemptId === attempt.attemptId;
            }) + 1);
            const remainingRetakes = Math.max(0, 2 - subjectAttempts.length);
            const band = getPerformanceBand(attempt.percentage);
            const rankEntry = leaderboard.find(function (entry) {
                return entry.studentId === student.id;
            });
            const wrongAnswers = (attempt.review || []).filter(function (item) {
                return !item.isCorrect;
            });
            const difficultySummary = buildDifficultyScoreSummary(attempt.review || []);

            setText('resultStudentName', attempt.studentName);
            setText('resultCourseTitle', attempt.courseTitle);
            setText('resultSubjectTitle', attempt.subjectTitle);
            setText('resultScore', attempt.score + '/' + attempt.total);
            setText('resultPercentage', attempt.percentage + '%');
            setText('resultBand', band.label);
            setText('resultRank', rankEntry ? '#' + rankEntry.rank : 'Not Ranked Yet');
            setText('resultSummary', 'You completed attempt ' + currentAttemptNumber + ' of 2 for ' + attempt.subjectTitle + ' with ' + attempt.answeredCount + ' answered questions and ' + attempt.warnings + ' tab warnings.');
            setText('resultReason', attempt.submitReason);

            setHtml('resultMetricGrid', [
                { label: 'Correct Answers', value: String(attempt.score), note: 'Out of ' + attempt.total + ' total questions' },
                { label: 'Wrong Or Missed', value: String(attempt.total - attempt.score), note: 'Includes unanswered items' },
                { label: 'Time Used', value: formatTimer(attempt.timeSpent), note: 'Auto-tracked from quiz launch to submission' },
                { label: 'Overall Average', value: insights.averagePercentage + '%', note: 'Only your own stored attempts are counted' }
            ].map(function (metric) {
                return '<article class="metric-card"><div class="metric-value">' + escapeHtml(metric.value) + '</div><h3 class="title-sm">' + escapeHtml(metric.label) + '</h3><div class="metric-foot">' + escapeHtml(metric.note) + '</div></article>';
            }).join(''));

            setHtml('analysisBars', [
                '<div class="analysis-bar"><div class="detail-row"><strong>Current Subject Score</strong><span>' + escapeHtml(attempt.percentage + '%') + '</span></div><div class="analysis-track"><div class="analysis-fill" style="width:' + Math.max(6, attempt.percentage) + '%;"></div></div></div>',
                '<div class="analysis-bar"><div class="detail-row"><strong>Your Overall Average</strong><span>' + escapeHtml(insights.averagePercentage + '%') + '</span></div><div class="analysis-track"><div class="analysis-fill" style="width:' + Math.max(6, insights.averagePercentage) + '%;"></div></div></div>'
            ].join(''));

            setHtml('difficultyBreakdown', difficultySummary.map(function (item) {
                return '<article class="metric-card"><div class="metric-value">' + escapeHtml(item.correct + '/' + item.total) + '</div><h3 class="title-sm">' + escapeHtml(item.label + ' Questions') + '</h3><div class="metric-foot">' + escapeHtml(getDifficultyDescription(item.label)) + '</div></article>';
            }).join(''));

            setHtml('subjectLeaderboard', leaderboard.length ? leaderboard.map(function (entry) {
                const you = entry.studentId === student.id ? ' (You)' : '';
                return '<div class="leaderboard-row"><span class="rank-badge">#' + escapeHtml(entry.rank) + '</span><div><strong>' + escapeHtml(entry.studentName + you) + '</strong><div class="muted">' + escapeHtml(entry.score + '/' + entry.total + ' correct') + '</div></div><strong>' + escapeHtml(entry.percentage + '%') + '</strong></div>';
            }).join('') : renderEmptyState('No leaderboard exists for this subject yet.'));

            setHtml('resultBestSubjects', buildSubjectListMarkup(insights.bestSubjects, 'Attempt more quizzes to unlock best-subject analysis.', 'Best'));
            setHtml('resultWeakSubjects', buildSubjectListMarkup(insights.weakSubjects, 'Attempt more quizzes to unlock weak-subject analysis.', 'Focus'));

            setHtml('wrongAnswerReview', wrongAnswers.length ? wrongAnswers.map(function (item, index) {
                return '<article class="review-card"><div class="stack-sm"><div class="detail-row"><strong>Review ' + escapeHtml(index + 1) + '</strong><span class="difficulty-pill difficulty-' + escapeHtml((item.difficulty || 'Moderate').toLowerCase()) + '">' + escapeHtml(item.difficulty || 'Moderate') + '</span></div><p><strong>Question:</strong> ' + escapeHtml(item.prompt) + '</p><p><strong>Your Answer:</strong> ' + escapeHtml(item.selectedText) + '</p><p><strong>Correct Answer:</strong> ' + escapeHtml(item.correctText) + '</p><p><strong>Why:</strong> ' + escapeHtml(item.explanation) + '</p></div></article>';
            }).join('') : '<article class="review-card correct"><strong>Perfect work.</strong><p>You answered every question correctly, so there are no wrong-answer explanations to show.</p></article>');

            setHtml('performanceBands', window.ELEARN_DATA.performanceBands.map(function (performanceBand) {
                const active = attempt.percentage >= performanceBand.min && attempt.percentage <= performanceBand.max ? ' active' : '';
                return '<div class="band-item' + active + '"><div class="title-sm">' + escapeHtml(performanceBand.label) + '</div><div class="muted">' + escapeHtml(performanceBand.min + '% - ' + performanceBand.max + '%') + '</div><p class="muted">' + escapeHtml(performanceBand.note) + '</p></div>';
            }).join(''));

            setText('certificateStudentName', attempt.studentName);
            setText('certificateSubjectTitle', attempt.subjectTitle);
            setText('certificateScoreText', attempt.score + '/' + attempt.total + ' scored on ' + formatDate(attempt.finishedAt));

            const downloadButton = document.getElementById('downloadCertificate');
            if (downloadButton) {
                downloadButton.addEventListener('click', function () {
                    downloadCertificate(attempt);
                });
            }

            const retakeButton = document.getElementById('retakeQuiz');
            if (retakeButton) {
                if (remainingRetakes > 0) {
                    retakeButton.href = pathTo('quiz.html') + '?course=' + encodeURIComponent(attempt.courseKey) + '&subject=' + encodeURIComponent(attempt.subjectKey);
                    retakeButton.textContent = 'Final Retake';
                    retakeButton.classList.remove('is-disabled');
                    retakeButton.removeAttribute('aria-disabled');
                } else {
                    retakeButton.removeAttribute('href');
                    retakeButton.textContent = 'Retake Limit Reached';
                    retakeButton.classList.add('is-disabled');
                    retakeButton.setAttribute('aria-disabled', 'true');
                    retakeButton.addEventListener('click', function (event) {
                        event.preventDefault();
                    });
                }
            }
        } catch (error) {
            showToast(error.message);
            window.location.href = pathTo('dashboard.html');
        }
    }

    function renderMetricCards(targetId, metrics) {
        setHtml(targetId, metrics.map(function (metric) {
            return '<article class="metric-card"><div class="metric-value">' + escapeHtml(metric.value) + '</div><h3 class="title-sm">' + escapeHtml(metric.label) + '</h3><div class="metric-foot">' + escapeHtml(metric.note || '') + '</div></article>';
        }).join(''));
    }

    function renderAdminTables(data, state) {
        renderMetricCards('adminMetrics', [
            { label: 'Registered Students', value: String(data.metrics.registeredStudents), note: 'All student accounts saved on the server' },
            { label: 'Submitted Quizzes', value: String(data.metrics.submittedQuizzes), note: 'Every completed attempt available for admin review' },
            { label: 'Pending Reschedules', value: String(data.metrics.pendingReschedules), note: 'Requests waiting for admin approval' },
            { label: 'Open Help Tickets', value: String(data.metrics.openHelpTickets), note: 'Queries still waiting for resolution' }
        ]);

        setHtml('adminLeaderboard', data.studentReports.length ? data.studentReports.map(function (report, index) {
            return '<div class="leaderboard-row"><span class="rank-badge">#' + escapeHtml(index + 1) + '</span><div><strong>' + escapeHtml(report.studentName) + '</strong><div class="muted">' + escapeHtml(report.email) + '</div></div><strong>' + escapeHtml(report.averagePercentage + '%') + '</strong></div>';
        }).join('') : renderEmptyState('Leaderboard will appear after student attempts are submitted.'));

        const rescheduleBody = document.getElementById('adminRescheduleBody');
        if (rescheduleBody) {
            rescheduleBody.innerHTML = data.reschedules.length ? data.reschedules.map(function (item) {
                return '<tr>' +
                    '<td><strong>' + escapeHtml(item.studentName) + '</strong><div class="muted">' + escapeHtml(item.courseTitle) + '</div></td>' +
                    '<td><strong>' + escapeHtml(item.subjectTitle) + '</strong><div class="muted">' + escapeHtml(item.reason) + '</div></td>' +
                    '<td>' + escapeHtml(item.preferredDay + ' | ' + item.preferredTime) + '</td>' +
                    '<td>' + escapeHtml(item.reason) + '</td>' +
                    '<td>' + buildStatusMarkup(item.status) + '</td>' +
                    '<td><div class="card-actions"><button class="ghost-button" type="button" data-reschedule-action="Approved" data-reschedule-id="' + escapeHtml(item.id) + '">Approve</button><button class="ghost-button" type="button" data-reschedule-action="Rejected" data-reschedule-id="' + escapeHtml(item.id) + '">Reject</button></div></td>' +
                    '</tr>';
            }).join('') : '<tr><td colspan="6">No reschedule requests yet.</td></tr>';
        }

        const helpBody = document.getElementById('adminHelpBody');
        if (helpBody) {
            helpBody.innerHTML = data.helpTickets.length ? data.helpTickets.map(function (item) {
                return '<tr>' +
                    '<td>' + escapeHtml(item.studentName) + '</td>' +
                    '<td>' + escapeHtml(item.category) + '</td>' +
                    '<td>' + escapeHtml(item.message) + '</td>' +
                    '<td>' + buildStatusMarkup(item.status) + '</td>' +
                    '<td><div class="card-actions"><button class="ghost-button" type="button" data-help-action="' + escapeHtml(item.status === 'Resolved' ? 'Open' : 'Resolved') + '" data-help-id="' + escapeHtml(item.id) + '">' + escapeHtml(item.status === 'Resolved' ? 'Reopen' : 'Resolve') + '</button></div></td>' +
                    '</tr>';
            }).join('') : '<tr><td colspan="5">No help tickets yet.</td></tr>';
        }

        const studentBody = document.getElementById('adminStudentBody');
        if (studentBody) {
            studentBody.innerHTML = data.students.length ? data.students.map(function (student) {
                return '<tr>' +
                    '<td>' + escapeHtml(student.name) + '</td>' +
                    '<td>' + escapeHtml(student.email) + '</td>' +
                    '<td>' + escapeHtml(getCourseTitle(student.courseKey)) + '</td>' +
                    '<td>' + escapeHtml(formatDateTime(student.createdAt)) + '</td>' +
                    '</tr>';
            }).join('') : '<tr><td colspan="4">No students registered yet.</td></tr>';
        }

        const attemptsBody = document.getElementById('adminRecentAttemptsBody');
        if (attemptsBody) {
            attemptsBody.innerHTML = data.attempts.length ? data.attempts.slice(0, 12).map(function (attempt) {
                return '<tr>' +
                    '<td>' + escapeHtml(attempt.studentName) + '</td>' +
                    '<td><strong>' + escapeHtml(attempt.subjectTitle) + '</strong><div class="muted">' + escapeHtml(attempt.courseTitle) + '</div></td>' +
                    '<td>' + escapeHtml(attempt.score + '/' + attempt.total) + '</td>' +
                    '<td>' + escapeHtml(attempt.percentage + '%') + '</td>' +
                    '<td>' + escapeHtml(formatDateTime(attempt.finishedAt)) + '</td>' +
                    '</tr>';
            }).join('') : '<tr><td colspan="5">No quiz attempts submitted yet.</td></tr>';
        }

        const reportBody = document.getElementById('adminReportBody');
        if (reportBody) {
            reportBody.innerHTML = data.studentReports.length ? data.studentReports.map(function (report) {
                const latest = report.latestAttempt ? report.latestAttempt.subjectTitle + ' (' + report.latestAttempt.percentage + '%)' : 'No attempts yet';
                return '<tr>' +
                    '<td><strong>' + escapeHtml(report.studentName) + '</strong><div class="muted">' + escapeHtml(report.email) + '</div></td>' +
                    '<td>' + escapeHtml(getCourseTitle(report.courseKey)) + '</td>' +
                    '<td>' + escapeHtml(report.attemptCount) + '</td>' +
                    '<td>' + escapeHtml(report.averagePercentage + '%') + '</td>' +
                    '<td>' + escapeHtml(report.bestSubject ? report.bestSubject.subjectTitle + ' (' + report.bestSubject.average + '%)' : 'Not available') + '</td>' +
                    '<td>' + escapeHtml(report.weakSubject ? report.weakSubject.subjectTitle + ' (' + report.weakSubject.average + '%)' : 'Not available') + '</td>' +
                    '<td>' + escapeHtml(latest) + '</td>' +
                    '</tr>';
            }).join('') : '<tr><td colspan="7">Student analysis will appear after attempts are submitted.</td></tr>';
        }

        const contactBody = document.getElementById('adminContactBody');
        if (contactBody) {
            contactBody.innerHTML = data.contactMessages.length ? data.contactMessages.map(function (message) {
                return '<tr>' +
                    '<td>' + escapeHtml(message.name) + '</td>' +
                    '<td>' + escapeHtml(message.email) + '</td>' +
                    '<td>' + escapeHtml(message.message) + '</td>' +
                    '<td>' + escapeHtml(formatDateTime(message.createdAt)) + '</td>' +
                    '</tr>';
            }).join('') : '<tr><td colspan="4">No contact messages received yet.</td></tr>';
        }

        fillCourseOptions('questionCourseFilter', state.questionCourseKey);
        const managedSubjects = fillSubjectOptions('questionSubjectFilter', state.questionCourseKey, state.questionSubjectKey, { availableOnly: true });
        if (!managedSubjects.some(function (subject) { return subject.id === state.questionSubjectKey; })) {
            state.questionSubjectKey = managedSubjects.length ? managedSubjects[0].id : '';
            fillSubjectOptions('questionSubjectFilter', state.questionCourseKey, state.questionSubjectKey, { availableOnly: true });
        }
    }

    function renderQuestionCoverage(questions) {
        const easy = questions.filter(function (question) { return question.difficulty === 'Easy'; }).length;
        const moderate = questions.filter(function (question) { return question.difficulty === 'Moderate'; }).length;
        const hard = questions.filter(function (question) { return question.difficulty === 'Hard'; }).length;

        renderMetricCards('questionCoverageMetrics', [
            { label: 'Custom Questions', value: String(questions.length), note: 'Each attempt draws a random set of 10 questions' },
            { label: 'Easy Bank', value: String(easy), note: 'Paper uses 3 Easy questions per attempt' },
            { label: 'Moderate Bank', value: String(moderate), note: 'Paper uses 4 Moderate questions per attempt' },
            { label: 'Hard Bank', value: String(hard), note: 'Paper uses 3 Hard questions per attempt' }
        ]);
    }

    function populateQuestionForm(question) {
        document.getElementById('questionId').value = question.id;
        document.getElementById('questionDifficulty').value = question.difficulty;
        document.getElementById('questionPrompt').value = question.prompt;
        document.getElementById('questionOptionA').value = question.options[0];
        document.getElementById('questionOptionB').value = question.options[1];
        document.getElementById('questionOptionC').value = question.options[2];
        document.getElementById('questionOptionD').value = question.options[3];
        document.getElementById('questionCorrectOption').value = question.correctOption;
        document.getElementById('questionExplanation').value = question.explanation;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function resetQuestionForm() {
        document.getElementById('questionId').value = '';
        document.getElementById('questionDifficulty').value = 'Easy';
        document.getElementById('questionPrompt').value = '';
        document.getElementById('questionOptionA').value = '';
        document.getElementById('questionOptionB').value = '';
        document.getElementById('questionOptionC').value = '';
        document.getElementById('questionOptionD').value = '';
        document.getElementById('questionCorrectOption').value = 'A';
        document.getElementById('questionExplanation').value = '';
    }

    function renderQuestionList(questions) {
        renderQuestionCoverage(questions);
        setHtml('questionList', questions.length ? questions.map(function (question) {
            return '<article class="resource-card stack-sm">' +
                '<div class="detail-row"><span class="difficulty-pill difficulty-' + escapeHtml(question.difficulty.toLowerCase()) + '">' + escapeHtml(question.difficulty) + '</span><span class="muted">Updated ' + escapeHtml(formatDateTime(question.updatedAt)) + '</span></div>' +
                '<h3 class="title-sm">' + escapeHtml(question.prompt) + '</h3>' +
                '<div class="stack-sm">' +
                '<div class="muted"><strong>A.</strong> ' + escapeHtml(question.options[0]) + '</div>' +
                '<div class="muted"><strong>B.</strong> ' + escapeHtml(question.options[1]) + '</div>' +
                '<div class="muted"><strong>C.</strong> ' + escapeHtml(question.options[2]) + '</div>' +
                '<div class="muted"><strong>D.</strong> ' + escapeHtml(question.options[3]) + '</div>' +
                '<div class="muted"><strong>Correct Option:</strong> ' + escapeHtml(question.correctOption) + '</div>' +
                '<div class="muted"><strong>Explanation:</strong> ' + escapeHtml(question.explanation) + '</div>' +
                '</div>' +
                '<div class="card-actions"><button class="ghost-button" type="button" data-question-edit="' + escapeHtml(question.id) + '">Edit</button><button class="ghost-button" type="button" data-question-delete="' + escapeHtml(question.id) + '">Delete</button></div>' +
                '</article>';
        }).join('') : renderEmptyState('No questions have been added for this subject yet.'));
    }

    async function initAdminDashboard() {
        const admin = await requireRole('admin');
        if (!admin) {
            return;
        }

        setText('adminName', admin.name);

        const firstSubject = getManagedSubjects(window.ELEARN_DATA.courses[0].id, true)[0];
        const state = {
            dashboard: null,
            questionCourseKey: window.ELEARN_DATA.courses[0].id,
            questionSubjectKey: firstSubject ? firstSubject.id : '',
            questions: []
        };

        async function loadQuestions() {
            if (!state.questionCourseKey || !state.questionSubjectKey) {
                state.questions = [];
                renderQuestionList(state.questions);
                return;
            }

            try {
                const payload = await api('questions', {
                    query: {
                        course: state.questionCourseKey,
                        subject: state.questionSubjectKey
                    }
                });
                state.questions = payload.questions || [];
                renderQuestionList(state.questions);
            } catch (error) {
                state.questions = [];
                renderQuestionList([]);
                showToast(error.message);
            }
        }

        async function loadDashboard() {
            try {
                state.dashboard = await api('admin_dashboard');
                renderAdminTables(state.dashboard, state);
                await loadQuestions();
            } catch (error) {
                showToast(error.message);
            }
        }

        const questionCourseFilter = document.getElementById('questionCourseFilter');
        const questionSubjectFilter = document.getElementById('questionSubjectFilter');
        if (questionCourseFilter) {
            questionCourseFilter.addEventListener('change', function () {
                state.questionCourseKey = questionCourseFilter.value;
                const subjects = fillSubjectOptions(questionSubjectFilter, state.questionCourseKey, null, { availableOnly: true });
                state.questionSubjectKey = subjects.length ? subjects[0].id : '';
                loadQuestions();
            });
        }
        if (questionSubjectFilter) {
            questionSubjectFilter.addEventListener('change', function () {
                state.questionSubjectKey = questionSubjectFilter.value;
                loadQuestions();
            });
        }

        const questionForm = document.getElementById('questionForm');
        if (questionForm) {
            questionForm.addEventListener('submit', async function (event) {
                event.preventDefault();
                clearMessage('questionFormMessage');

                try {
                    const payload = await api('save_question', {
                        method: 'POST',
                        body: {
                            id: document.getElementById('questionId').value || undefined,
                            courseKey: state.questionCourseKey,
                            subjectKey: state.questionSubjectKey,
                            difficulty: document.getElementById('questionDifficulty').value,
                            prompt: document.getElementById('questionPrompt').value.trim(),
                            optionA: document.getElementById('questionOptionA').value.trim(),
                            optionB: document.getElementById('questionOptionB').value.trim(),
                            optionC: document.getElementById('questionOptionC').value.trim(),
                            optionD: document.getElementById('questionOptionD').value.trim(),
                            correctOption: document.getElementById('questionCorrectOption').value,
                            explanation: document.getElementById('questionExplanation').value.trim()
                        }
                    });

                    showMessage('questionFormMessage', payload.message, 'success');
                    state.questions = payload.questions || [];
                    renderQuestionList(state.questions);
                    resetQuestionForm();
                } catch (error) {
                    showMessage('questionFormMessage', error.message, 'error');
                }
            });
        }

        const resetButton = document.getElementById('questionResetButton');
        if (resetButton) {
            resetButton.addEventListener('click', function () {
                clearMessage('questionFormMessage');
                resetQuestionForm();
            });
        }

        const questionList = document.getElementById('questionList');
        if (questionList) {
            questionList.addEventListener('click', async function (event) {
                const editButton = event.target.closest('[data-question-edit]');
                const deleteButton = event.target.closest('[data-question-delete]');

                if (editButton) {
                    const question = state.questions.find(function (item) {
                        return String(item.id) === editButton.dataset.questionEdit;
                    });

                    if (question) {
                        populateQuestionForm(question);
                    }
                }

                if (deleteButton) {
                    const confirmed = window.confirm('Delete this question from the bank?');
                    if (!confirmed) {
                        return;
                    }

                    try {
                        await api('delete_question', {
                            method: 'POST',
                            body: {
                                id: Number(deleteButton.dataset.questionDelete)
                            }
                        });
                        showToast('Question deleted successfully.');
                        await loadQuestions();
                    } catch (error) {
                        showToast(error.message);
                    }
                }
            });
        }

        const rescheduleBody = document.getElementById('adminRescheduleBody');
        if (rescheduleBody) {
            rescheduleBody.addEventListener('click', async function (event) {
                const button = event.target.closest('[data-reschedule-action]');
                if (!button) {
                    return;
                }

                const note = window.prompt('Add an optional admin note for this request.', '') || '';
                try {
                    await api('update_reschedule', {
                        method: 'POST',
                        body: {
                            id: Number(button.dataset.rescheduleId),
                            status: button.dataset.rescheduleAction,
                            adminNote: note
                        }
                    });
                    showToast('Reschedule request updated.');
                    await loadDashboard();
                } catch (error) {
                    showToast(error.message);
                }
            });
        }

        const helpBody = document.getElementById('adminHelpBody');
        if (helpBody) {
            helpBody.addEventListener('click', async function (event) {
                const button = event.target.closest('[data-help-action]');
                if (!button) {
                    return;
                }

                const resolution = window.prompt('Write the admin resolution or update note.', '') || '';
                try {
                    await api('update_help_ticket', {
                        method: 'POST',
                        body: {
                            id: Number(button.dataset.helpId),
                            status: button.dataset.helpAction,
                            resolution: resolution || 'Updated by admin.'
                        }
                    });
                    showToast('Help ticket updated.');
                    await loadDashboard();
                } catch (error) {
                    showToast(error.message);
                }
            });
        }

        await loadDashboard();
    }

    async function initContactPage() {
        const session = await getSession();
        syncAuthButtons(session);

        setText('contactCourseCount', String(window.ELEARN_DATA.courses.length));

        if (session) {
            const nameInput = document.getElementById('contactName');
            const emailInput = document.getElementById('contactEmail');
            if (nameInput) {
                nameInput.value = session.name || '';
            }
            if (emailInput) {
                emailInput.value = session.email || '';
            }
        }

        const form = document.getElementById('contactForm');
        if (!form) {
            return;
        }

        form.addEventListener('submit', async function (event) {
            event.preventDefault();
            clearMessage('contactFormMessage');

            const name = document.getElementById('contactName').value.trim();
            const email = document.getElementById('contactEmail').value.trim();
            const message = document.getElementById('contactMessage').value.trim();

            if (!name || !email || !message) {
                showMessage('contactFormMessage', 'Please complete the contact form.', 'error');
                return;
            }

            try {
                const payload = await api('contact', {
                    method: 'POST',
                    body: {
                        name: name,
                        email: email,
                        message: message
                    }
                });
                showMessage('contactFormMessage', payload.message, 'success');
                document.getElementById('contactMessage').value = '';
            } catch (error) {
                showMessage('contactFormMessage', error.message, 'error');
            }
        });
    }

    async function initAboutPage() {
        const session = await getSession();
        syncAuthButtons(session);

        const courseCount = window.ELEARN_DATA.courses.length;
        const subjectCount = window.ELEARN_DATA.courses.reduce(function (total, course) {
            return total + course.subjects.length;
        }, 0);

        setText('aboutCourseCount', String(courseCount));
        setText('aboutSubjectCount', String(subjectCount));
    }

    async function initPage() {
        bindLogoutButtons();

        const page = document.body.dataset.page;
        const session = await getSession();
        syncAuthButtons(session);

        if (page === 'landing') {
            renderLandingPage();
        } else if (page === 'student-register') {
            await initRegisterPage();
        } else if (page === 'student-login') {
            await initStudentLoginPage();
        } else if (page === 'admin-login') {
            await initAdminLoginPage();
        } else if (page === 'dashboard') {
            await initDashboardPage();
        } else if (page === 'quiz') {
            await initQuizPage();
        } else if (page === 'result') {
            await initResultPage();
        } else if (page === 'admin-dashboard') {
            await initAdminDashboard();
        } else if (page === 'contact') {
            await initContactPage();
        } else if (page === 'about') {
            await initAboutPage();
        }
    }

    document.addEventListener('DOMContentLoaded', function () {
        initPage().catch(function (error) {
            showToast(error.message || 'Something went wrong while loading the page.');
        });
    });
})();
