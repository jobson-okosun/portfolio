window.addEventListener('DOMContentLoaded', () => {
    const STAGE_WIDTH = 960;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scaleStage = (container) => {
        if (!container) return;
        const stage = container.querySelector('.showcase-stage');
        if (!stage || container.clientWidth === 0) return;
        const scale = Math.max(container.clientWidth / STAGE_WIDTH, 0.1);
        stage.style.transform = `scale(${scale})`;
    };

    const resizeObserver = new ResizeObserver((entries) => {
        entries.forEach((entry) => scaleStage(entry.target));
    });

    document.querySelectorAll('.showcase-viewport').forEach((vp) => {
        resizeObserver.observe(vp);
        scaleStage(vp);
    });

    const stageHost = document.getElementById('lightbox-stage-host');
    if (stageHost) resizeObserver.observe(stageHost);

    // Choreographed Demo Runner for each 960x540 stage
    const createShowcaseRunner = (stageEl, steps, onStep, intervalMs = 2700) => {
        if (!stageEl || !steps.length) return;
        const cursor = stageEl.querySelector('.demo-cursor');
        let currentIndex = 0;
        let isVisible = false;
        let isHovered = false;
        let timerId = null;
        let clickTimeoutId = null;

        const moveCursorTo = (selector) => {
            if (!cursor || prefersReducedMotion) return;
            const target = stageEl.querySelector(selector);
            if (!target) return;

            const stageRect = stageEl.getBoundingClientRect();
            const targetRect = target.getBoundingClientRect();
            const currentScale = Math.max(stageRect.width / STAGE_WIDTH, 0.1);

            const x = (targetRect.left - stageRect.left + targetRect.width * 0.5) / currentScale;
            const y = (targetRect.top - stageRect.top + targetRect.height * 0.55) / currentScale;

            cursor.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        };

        const runStep = () => {
            if (!isVisible || isHovered || prefersReducedMotion) return;
            const step = steps[currentIndex];
            moveCursorTo(step.target);

            clearTimeout(clickTimeoutId);
            clickTimeoutId = setTimeout(() => {
                if (!isVisible || isHovered) return;
                if (cursor) {
                    cursor.classList.remove('clicking');
                    void cursor.offsetWidth;
                    cursor.classList.add('clicking');
                }
                onStep(step, currentIndex);
                currentIndex = (currentIndex + 1) % steps.length;
            }, 640);
        };

        const startLoop = () => {
            if (prefersReducedMotion || timerId || !isVisible || isHovered) return;
            runStep();
            timerId = setInterval(runStep, intervalMs);
        };

        const stopLoop = () => {
            clearInterval(timerId);
            clearTimeout(clickTimeoutId);
            timerId = null;
        };

        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    isVisible = entry.isIntersecting;
                    if (isVisible) startLoop();
                    else stopLoop();
                });
            },
            { threshold: 0.25 }
        );
        io.observe(stageEl);

        stageEl.addEventListener('pointerenter', () => {
            isHovered = true;
            stageEl.parentElement?.classList.add('user-active');
            stopLoop();
        });

        stageEl.addEventListener('pointerleave', () => {
            isHovered = false;
            stageEl.parentElement?.classList.remove('user-active');
            startLoop();
        });
    };

    // =========================================================================
    // 1. LiteHQ — Live Desktop Database IDE Showcase
    // =========================================================================
    const initLiteHQ = () => {
        const stage = document.querySelector('[data-showcase="litehq"]');
        if (!stage) return;

        const tables = {
            pg_stat_statements: {
                records: '640 RECORDS',
                latency: '3.4 ms',
                query: 'SELECT queryid, calls, mean_exec_time, query FROM extensions.pg_stat_statements LIMIT 100;',
                breadcrumb: 'postgres  ›  extensions  ›  pg_stat_statements',
                columns: ['Userid', 'Calls', 'Mean ms', 'Query'],
                rows: [
                    ['10', '14,820', '0.42 ms', 'SELECT * FROM "auth"."users" WHERE id = $1 LIMIT $2'],
                    ['16545', '8,312', '1.18 ms', 'CREATE TABLE IF NOT EXISTS auth.sso_sessions (id uuid not null)'],
                    ['16388', '5,940', '0.29 ms', 'SELECT datname, numbackends FROM pg_stat_database WHERE datname = $1'],
                    ['16547', '3,104', '2.06 ms', 'ALTER TABLE "realtime"."messages" ALTER COLUMN "uuid" TYPE uuid'],
                    ['10', '1,895', '0.84 ms', 'GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA realtime TO admin'],
                    ['16487', '942', '3.12 ms', 'WITH role_setting AS (SELECT r.rolname FROM pg_auth_members m)'],
                ],
            },
            'auth.users': {
                records: '1,284 RECORDS',
                latency: '1.9 ms',
                query: 'SELECT id, email, role, last_sign_in_at FROM auth.users ORDER BY last_sign_in_at DESC;',
                breadcrumb: 'postgres  ›  auth  ›  users',
                columns: ['User ID', 'Email', 'Role', 'Last Sign In'],
                rows: [
                    ['usr_94f1a', 'job.okosun@multilent.ng', 'admin', '2 mins ago'],
                    ['usr_82c0e', 'adaeze.m@fintech.io', 'authenticated', '14 mins ago'],
                    ['usr_77b4c', 'tunde.dev@lagoslabs.com', 'authenticated', '38 mins ago'],
                    ['usr_61d9b', 'kemi.ops@paystack.dev', 'service_role', '1 hr ago'],
                    ['usr_49a2f', 'chidi@abuja.cloud', 'authenticated', '3 hrs ago'],
                    ['usr_38e7d', 'sadiq.ai@neural.ng', 'authenticated', '5 hrs ago'],
                ],
            },
            'realtime.messages': {
                records: '4,912 RECORDS',
                latency: '2.6 ms',
                query: 'SELECT id, topic, event, inserted_at FROM realtime.messages ORDER BY inserted_at DESC;',
                breadcrumb: 'postgres  ›  realtime  ›  messages',
                columns: ['Msg ID', 'Topic', 'Event', 'Inserted At'],
                rows: [
                    ['msg_80421', 'room:schema-sync', 'broadcast', '00:14:09.412 UTC'],
                    ['msg_80420', 'db:pg_stat_statements', 'postgres_changes', '00:14:08.104 UTC'],
                    ['msg_80419', 'presence:studio-1', 'presence_diff', '00:14:05.887 UTC'],
                    ['msg_80418', 'room:deploy-hooks', 'broadcast', '00:14:01.219 UTC'],
                    ['msg_80417', 'db:auth_users', 'postgres_changes', '00:13:57.902 UTC'],
                    ['msg_80416', 'presence:studio-1', 'join', '00:13:54.330 UTC'],
                ],
            },
        };

        const tableBtns = stage.querySelectorAll('[data-litehq-table]');
        const runBtn = stage.querySelector('#litehq-run-btn');
        const recordsEl = stage.querySelector('#litehq-records');
        const queryEl = stage.querySelector('#litehq-query');
        const breadcrumbEl = stage.querySelector('#litehq-breadcrumb');
        const latencyEl = stage.querySelector('#litehq-latency');
        const theadEl = stage.querySelector('#litehq-thead');
        const tbodyEl = stage.querySelector('#litehq-tbody');

        const renderTable = (key, flash = false, latencyOverride = null) => {
            const data = tables[key];
            if (!data) return;

            tableBtns.forEach((btn) => {
                btn.classList.toggle('is-active', btn.dataset.litehqTable === key);
            });

            if (recordsEl) recordsEl.textContent = data.records;
            if (queryEl) queryEl.textContent = data.query;
            if (breadcrumbEl) breadcrumbEl.textContent = data.breadcrumb;
            if (latencyEl) latencyEl.textContent = latencyOverride || data.latency;

            if (theadEl) {
                theadEl.innerHTML = data.columns
                    .map((col, idx) => `<th class="py-2.5 px-3 text-left font-medium text-[11px] text-zinc-400 border-b border-white/10 ${idx === 3 ? 'w-[46%]' : ''}">${col} <span class="text-zinc-600 ml-1">VARCHAR</span></th>`)
                    .join('');
            }

            if (tbodyEl) {
                tbodyEl.innerHTML = data.rows
                    .map(
                        (row) => `<tr class="border-b border-white/[0.05] hover:bg-white/[0.03] ${flash ? 'row-flash' : ''}">
                            <td class="py-2.5 px-3 font-mono-code text-[11px] text-zinc-300 truncate max-w-[110px]">${row[0]}</td>
                            <td class="py-2.5 px-3 font-mono-code text-[11px] text-zinc-300 truncate max-w-[150px]">${row[1]}</td>
                            <td class="py-2.5 px-3 font-mono-code text-[11px] text-cyan-300 truncate max-w-[120px]">${row[2]}</td>
                            <td class="py-2.5 px-3 font-mono-code text-[11px] text-zinc-400 truncate max-w-[340px]">${row[3]}</td>
                        </tr>`
                    )
                    .join('');
            }
        };

        let activeKey = 'pg_stat_statements';
        renderTable(activeKey, false);

        tableBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                activeKey = btn.dataset.litehqTable;
                renderTable(activeKey, true);
            });
        });

        runBtn?.addEventListener('click', () => {
            const jitter = `${(1.5 + Math.random() * 2.1).toFixed(1)} ms`;
            renderTable(activeKey, true, jitter);
        });

        createShowcaseRunner(
            stage,
            [
                { target: '[data-litehq-table="auth.users"]', action: 'table', key: 'auth.users' },
                { target: '#litehq-run-btn', action: 'run' },
                { target: '[data-litehq-table="realtime.messages"]', action: 'table', key: 'realtime.messages' },
                { target: '[data-litehq-table="pg_stat_statements"]', action: 'table', key: 'pg_stat_statements' },
                { target: '#litehq-run-btn', action: 'run' },
            ],
            (step) => {
                if (step.action === 'table') {
                    activeKey = step.key;
                    renderTable(activeKey, true);
                } else {
                    runBtn?.click();
                }
            },
            2500
        );
    };

    // =========================================================================
    // 2. CourseLink — Faithful Light-Mode Dashboard & Audio Player Showcase
    // =========================================================================
    const initCourseLink = () => {
        const stage = document.querySelector('[data-showcase="courselink"]');
        if (!stage) return;

        const homeView = stage.querySelector('#cl-view-home');
        const playerView = stage.querySelector('#cl-view-player');
        const navTabs = stage.querySelectorAll('.cl-nav-tab[data-cl-view-btn]');
        const viewTriggers = stage.querySelectorAll('[data-cl-view-btn]');
        const heartBtns = stage.querySelectorAll('[data-cl-heart]');
        const playBtns = stage.querySelectorAll('[data-cl-play]');
        const lessonBtns = stage.querySelectorAll('[data-cl-lesson]');
        const wishlistCountEl = stage.querySelector('#cl-wishlist-count');
        const listensCountEl = stage.querySelector('#cl-listens-count');
        const playerTitleEl = stage.querySelector('#cl-player-title');
        const playerSubEl = stage.querySelector('#cl-player-sub');
        const audioTimeEl = stage.querySelector('#cl-audio-time');
        const audioProgressEl = stage.querySelector('#cl-audio-progress');
        const courseBarEl = stage.querySelector('#cl-course-bar');
        const audioToggleBtn = stage.querySelector('#cl-audio-toggle');

        const lessons = [
            { title: 'Property Law Practice', sub: 'General Overview and Applicable laws', time: '01:24', pct: '32%', coursePct: '38%' },
            { title: 'Civil Litigation', sub: 'Deeds and Power of Attorney', time: '02:48', pct: '54%', coursePct: '62%' },
            { title: 'Professional Ethics', sub: 'Land Registration law Lagos & taxation', time: '03:52', pct: '74%', coursePct: '78%' },
            { title: 'Criminal Litigation', sub: 'Personal Representatives and Assent', time: '04:15', pct: '82%', coursePct: '92%' },
        ];

        let wishlistCount = 0;
        let listensCount = 0;
        let isPlaying = true;

        const switchView = (view) => {
            const isPlayer = view === 'player';
            homeView?.classList.toggle('hidden', isPlayer);
            playerView?.classList.toggle('hidden', !isPlayer);
            navTabs.forEach((tab) => {
                tab.classList.toggle('is-active', tab.dataset.clViewBtn === view);
            });
        };

        const selectLesson = (idx, customTitle = null, customSub = null) => {
            const data = lessons[Number(idx)] || lessons[0];
            lessonBtns.forEach((btn) => {
                btn.classList.toggle('is-active', btn.dataset.clLesson === String(idx));
            });
            if (playerTitleEl) playerTitleEl.textContent = customTitle || data.title;
            if (playerSubEl) playerSubEl.textContent = customSub || data.sub;
            if (audioTimeEl) audioTimeEl.textContent = data.time;
            if (audioProgressEl) audioProgressEl.style.width = data.pct;
            if (courseBarEl) courseBarEl.style.width = data.coursePct;
        };

        const toggleHeart = (btn) => {
            const liked = btn.classList.toggle('is-liked');
            wishlistCount = Math.max(0, wishlistCount + (liked ? 1 : -1));
            if (wishlistCountEl) wishlistCountEl.textContent = String(wishlistCount);
        };

        const openCoursePlayer = (btn) => {
            listensCount += 1;
            if (listensCountEl) listensCountEl.textContent = String(listensCount);
            const map = { property: '0', civil: '1', ethics: '2', criminal: '3' };
            const idx = map[btn.dataset.clPlay] || '0';
            selectLesson(idx, btn.dataset.clTitle, btn.dataset.clSub);
            switchView('player');
        };

        viewTriggers.forEach((btn) => {
            btn.addEventListener('click', () => switchView(btn.dataset.clViewBtn));
        });

        heartBtns.forEach((btn) => btn.addEventListener('click', () => toggleHeart(btn)));
        playBtns.forEach((btn) => btn.addEventListener('click', () => openCoursePlayer(btn)));
        lessonBtns.forEach((btn) => btn.addEventListener('click', () => selectLesson(btn.dataset.clLesson)));

        audioToggleBtn?.addEventListener('click', () => {
            isPlaying = !isPlaying;
            const ring = stage.querySelector('.cl-audio-ring');
            if (ring) ring.style.animationPlayState = isPlaying ? 'running' : 'paused';
            audioToggleBtn.innerHTML = isPlaying
                ? '<svg class="w-4 h-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'
                : '<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';
        });

        createShowcaseRunner(
            stage,
            [
                { target: '[data-cl-heart="civil"]', type: 'heart', el: '[data-cl-heart="civil"]' },
                { target: '[data-cl-play="property"]', type: 'play', el: '[data-cl-play="property"]' },
                { target: '#cl-view-player [data-cl-lesson="1"]', type: 'lesson', index: '1' },
                { target: '.cl-nav-tab[data-cl-view-btn="home"]', type: 'view', view: 'home' },
            ],
            (step) => {
                if (step.type === 'heart') {
                    const btn = stage.querySelector(step.el);
                    if (btn) toggleHeart(btn);
                } else if (step.type === 'play') {
                    const btn = stage.querySelector(step.el);
                    if (btn) openCoursePlayer(btn);
                } else if (step.type === 'lesson') {
                    selectLesson(step.index);
                } else if (step.type === 'view') {
                    switchView(step.view);
                }
            },
            2700
        );
    };

    // =========================================================================
    // 3. Gazetteer — Interactive Geospatial World Map Showcase
    // =========================================================================
    const initGazetteer = () => {
        const stage = document.querySelector('[data-showcase="gazetteer"]');
        if (!stage) return;

        const countries = {
            ng: {
                flag: 'NG',
                name: 'Nigeria',
                capital: 'Abuja',
                coords: '9.0765° N, 7.3986° E',
                tz: 'WAT (UTC+1)',
                currency: 'NGN (₦)',
                latency: '31 ms',
            },
            uk: {
                flag: 'UK',
                name: 'United Kingdom',
                capital: 'London',
                coords: '51.5072° N, 0.1276° W',
                tz: 'GMT / BST',
                currency: 'GBP (£)',
                latency: '24 ms',
            },
            us: {
                flag: 'US',
                name: 'United States',
                capital: 'Washington, D.C.',
                coords: '38.9072° N, 77.0369° W',
                tz: 'EST (UTC-5)',
                currency: 'USD ($)',
                latency: '29 ms',
            },
            jp: {
                flag: 'JP',
                name: 'Japan',
                capital: 'Tokyo',
                coords: '35.6762° N, 139.6503° E',
                tz: 'JST (UTC+9)',
                currency: 'JPY (¥)',
                latency: '42 ms',
            },
        };

        const mapSurface = stage.querySelector('#gz-map-surface');
        const layerBtns = stage.querySelectorAll('[data-gz-layer]');
        const pinBtns = stage.querySelectorAll('[data-gz-pin]');
        const flagEl = stage.querySelector('#gz-flag');
        const nameEl = stage.querySelector('#gz-country');
        const capitalEl = stage.querySelector('#gz-capital');
        const coordsEl = stage.querySelector('#gz-coords');
        const tzEl = stage.querySelector('#gz-tz');
        const currencyEl = stage.querySelector('#gz-currency');
        const latencyEl = stage.querySelector('#gz-latency');

        const selectCountry = (code) => {
            const c = countries[code];
            if (!c) return;
            pinBtns.forEach((pin) => {
                const active = pin.dataset.gzPin === code;
                pin.classList.toggle('is-active', active);
                const dot = pin.querySelector('[data-gz-dot]');
                const ring = pin.querySelector('[data-gz-ring]');
                if (dot) {
                    dot.style.backgroundColor = active ? '#c6ff34' : '#7940d5';
                    dot.style.boxShadow = active ? '0 0 14px rgba(198,255,52,0.85)' : '0 0 8px rgba(121,64,213,0.7)';
                }
                if (ring) {
                    ring.style.borderColor = active ? '#c6ff34' : '#7940d5';
                }
            });

            if (flagEl) flagEl.textContent = c.flag;
            if (nameEl) nameEl.textContent = c.name;
            if (capitalEl) capitalEl.textContent = c.capital;
            if (coordsEl) coordsEl.textContent = c.coords;
            if (tzEl) tzEl.textContent = c.tz;
            if (currencyEl) currencyEl.textContent = c.currency;
            if (latencyEl) latencyEl.textContent = `Geoapify · ${c.latency}`;
        };

        const selectLayer = (layer) => {
            if (mapSurface) mapSurface.setAttribute('data-map-theme', layer);
            layerBtns.forEach((btn) => {
                btn.classList.toggle('is-active', btn.dataset.gzLayer === layer);
            });
        };

        selectCountry('ng');
        selectLayer('dark');

        pinBtns.forEach((pin) => pin.addEventListener('click', () => selectCountry(pin.dataset.gzPin)));
        layerBtns.forEach((btn) => btn.addEventListener('click', () => selectLayer(btn.dataset.gzLayer)));

        createShowcaseRunner(
            stage,
            [
                { target: '[data-gz-layer="satellite"]', type: 'layer', value: 'satellite' },
                { target: '[data-gz-pin="uk"]', type: 'pin', value: 'uk' },
                { target: '[data-gz-pin="us"]', type: 'pin', value: 'us' },
                { target: '[data-gz-layer="terrain"]', type: 'layer', value: 'terrain' },
                { target: '[data-gz-pin="jp"]', type: 'pin', value: 'jp' },
                { target: '[data-gz-layer="dark"]', type: 'layer', value: 'dark' },
                { target: '[data-gz-pin="ng"]', type: 'pin', value: 'ng' },
            ],
            (step) => {
                if (step.type === 'pin') selectCountry(step.value);
                else selectLayer(step.value);
            },
            2500
        );
    };

    // =========================================================================
    // 4. InkMind API — Live Endpoint Telemetry & Agenda.js Pipeline Showcase
    // =========================================================================
    const initInkMind = () => {
        const stage = document.querySelector('[data-showcase="inkmind"]');
        if (!stage) return;

        const endpoints = {
            login: {
                status: '200 OK',
                statusClass: 'text-[#c6ff34] bg-[#c6ff34]/10 border-[#c6ff34]/30',
                latency: '18 ms',
                activeNodes: ['client', 'jwt', 'express'],
                workerLog: '[Agenda] idle · awaiting scheduled reminders',
                json: `{
  "status": "authenticated",
  "user": { "id": "66f1a9c2", "email": "job@inkmind.dev" },
  "tokenType": "Bearer",
  "expiresIn": "24h"
}`,
            },
            create: {
                status: '201 Created',
                statusClass: 'text-[#c6ff34] bg-[#c6ff34]/10 border-[#c6ff34]/30',
                latency: '27 ms',
                activeNodes: ['client', 'jwt', 'express', 'mongo'],
                workerLog: '[MongoDB] inserted note #nt_8942 (indexed)',
                json: `{
  "noteId": "nt_8942b1",
  "title": "Architecture RFC — Vector Sync",
  "tags": ["backend", "mongodb"],
  "savedAt": "2026-12-13T23:18:04Z"
}`,
            },
            get: {
                status: '200 OK',
                statusClass: 'text-[#c6ff34] bg-[#c6ff34]/10 border-[#c6ff34]/30',
                latency: '14 ms',
                activeNodes: ['client', 'express', 'mongo'],
                workerLog: '[MongoDB] index hit on userId + noteId',
                json: `{
  "noteId": "nt_8942b1",
  "wordCount": 1420,
  "encrypted": true,
  "collaborators": 2
}`,
            },
            remind: {
                status: '202 Queued',
                statusClass: 'text-[#ac85eb] bg-[#7940d5]/20 border-[#7940d5]/45',
                latency: '22 ms',
                activeNodes: ['client', 'jwt', 'express', 'agenda'],
                workerLog: '[Agenda.js] job "send-note-reminder" scheduled (+2h)',
                json: `{
  "jobId": "ag_7710e4",
  "queue": "send-note-reminder",
  "runAt": "in 2 hours",
  "mongoLock": "acquired"
}`,
            },
        };

        const epBtns = stage.querySelectorAll('[data-im-endpoint]');
        const statusEl = stage.querySelector('#im-status');
        const latencyEl = stage.querySelector('#im-latency');
        const jsonEl = stage.querySelector('#im-json');
        const logEl = stage.querySelector('#im-worker-log');
        const nodes = stage.querySelectorAll('[data-im-node]');

        const selectEndpoint = (key) => {
            const data = endpoints[key];
            if (!data) return;

            epBtns.forEach((btn) => {
                btn.classList.toggle('is-active', btn.dataset.imEndpoint === key);
            });

            if (statusEl) {
                statusEl.textContent = data.status;
                statusEl.className = `px-2 py-0.5 rounded-md border font-mono-code text-[11px] font-medium ${data.statusClass}`;
            }
            if (latencyEl) latencyEl.textContent = data.latency;
            if (jsonEl) jsonEl.textContent = data.json;
            if (logEl) logEl.textContent = data.workerLog;

            nodes.forEach((node) => {
                const active = data.activeNodes.includes(node.dataset.imNode);
                node.style.borderColor = active ? 'rgba(198, 255, 52, 0.65)' : 'rgba(255, 255, 255, 0.12)';
                node.style.backgroundColor = active ? 'rgba(198, 255, 52, 0.08)' : 'rgba(255, 255, 255, 0.03)';
            });
        };

        selectEndpoint('login');
        epBtns.forEach((btn) => btn.addEventListener('click', () => selectEndpoint(btn.dataset.imEndpoint)));

        createShowcaseRunner(
            stage,
            [
                { target: '[data-im-endpoint="create"]', key: 'create' },
                { target: '[data-im-endpoint="get"]', key: 'get' },
                { target: '[data-im-endpoint="remind"]', key: 'remind' },
                { target: '[data-im-endpoint="login"]', key: 'login' },
            ],
            (step) => selectEndpoint(step.key),
            2600
        );
    };

    // =========================================================================
    // 5. Autocheck API — Live VIN Valuation & Loan Underwriting Showcase
    // =========================================================================
    const initAutocheck = () => {
        const stage = document.querySelector('[data-showcase="autocheck"]');
        if (!stage) return;

        const vins = {
            toyota: {
                vin: '5TDZZ3DC8LS042918',
                vehicle: '2021 Toyota Sienna XLE · AWD',
                valuation: '$34,850',
                score: '94 / 100',
                barWidth: '94%',
                status: 'PRE-APPROVED',
                offer: 'Max Loan $27,880 · 14.5% APR · 48 mos',
                json: `{
  "vin": "5TDZZ3DC8LS042918",
  "marketValueUSD": 34850,
  "titleStatus": "CLEAN",
  "loanDecision": "PRE_APPROVED",
  "ltvRatio": 0.80
}`,
            },
            benz: {
                vin: '4JGFB4KB9NA618204',
                vehicle: '2022 Mercedes-Benz GLE 350 · 4MATIC',
                valuation: '$56,200',
                score: '97 / 100',
                barWidth: '97%',
                status: 'PRE-APPROVED',
                offer: 'Max Loan $44,960 · 13.8% APR · 60 mos',
                json: `{
  "vin": "4JGFB4KB9NA618204",
  "marketValueUSD": 56200,
  "titleStatus": "CLEAN",
  "loanDecision": "PRE_APPROVED",
  "ltvRatio": 0.80
}`,
            },
            honda: {
                vin: '1HGCV1F30LA094712',
                vehicle: '2020 Honda Accord Sport · 1.5T',
                valuation: '$24,400',
                score: '89 / 100',
                barWidth: '89%',
                status: 'ELIGIBLE',
                offer: 'Max Loan $18,300 · 15.2% APR · 36 mos',
                json: `{
  "vin": "1HGCV1F30LA094712",
  "marketValueUSD": 24400,
  "titleStatus": "CLEAN",
  "loanDecision": "ELIGIBLE",
  "ltvRatio": 0.75
}`,
            },
        };

        const vinBtns = stage.querySelectorAll('[data-ac-vin]');
        const vinCodeEl = stage.querySelector('#ac-vin-code');
        const vehicleEl = stage.querySelector('#ac-vehicle');
        const valuationEl = stage.querySelector('#ac-valuation');
        const scoreEl = stage.querySelector('#ac-score');
        const scoreBarEl = stage.querySelector('#ac-score-bar');
        const statusEl = stage.querySelector('#ac-loan-status');
        const offerEl = stage.querySelector('#ac-offer');
        const jsonEl = stage.querySelector('#ac-json');

        const selectVin = (key) => {
            const d = vins[key];
            if (!d) return;

            vinBtns.forEach((btn) => {
                btn.classList.toggle('is-active', btn.dataset.acVin === key);
            });

            if (vinCodeEl) vinCodeEl.textContent = d.vin;
            if (vehicleEl) vehicleEl.textContent = d.vehicle;
            if (valuationEl) valuationEl.textContent = d.valuation;
            if (scoreEl) scoreEl.textContent = d.score;
            if (scoreBarEl) scoreBarEl.style.width = d.barWidth;
            if (statusEl) statusEl.textContent = d.status;
            if (offerEl) offerEl.textContent = d.offer;
            if (jsonEl) jsonEl.textContent = d.json;
        };

        selectVin('toyota');
        vinBtns.forEach((btn) => btn.addEventListener('click', () => selectVin(btn.dataset.acVin)));

        createShowcaseRunner(
            stage,
            [
                { target: '[data-ac-vin="benz"]', key: 'benz' },
                { target: '[data-ac-vin="honda"]', key: 'honda' },
                { target: '[data-ac-vin="toyota"]', key: 'toyota' },
            ],
            (step) => selectVin(step.key),
            2900
        );
    };

    // =========================================================================
    // 0. QueryPilot — Welcome Screen + Centered Answer Workspace Showcase
    // =========================================================================
    const initQueryPilot = () => {
        const stage = document.querySelector('[data-showcase="querypilot"]');
        if (!stage) return;

        const presets = {
            payouts: {
                prompt: 'Top 10 merchants by failed payout volume',
                explanation:
                    'Joins payouts with merchants and ranks the top merchants by failed payout USD volume.',
                meta: '10 rows · 1.4 ms · Read-only',
                sql: `SELECT m.name AS merchant, m.country, COUNT(p.id) AS failed_payouts, ROUND(SUM(p.amount_usd), 2) AS failed_usd\nFROM payouts p\nJOIN merchants m ON m.id = p.merchant_id\nWHERE p.status = 'failed'\nGROUP BY m.id\nORDER BY failed_usd DESC\nLIMIT 10;`,
                safe: true,
                columns: ['merchant', 'country', 'failed_payouts', 'failed_usd'],
                rows: [
                    ['PayNova Labs', 'NG', '12', '$68,420.50'],
                    ['KoraFlow HQ', 'NG', '9', '$51,910.00'],
                    ['ZestLedger Pay', 'GH', '8', '$42,380.25'],
                    ['NairaBridge Digital', 'KE', '7', '$36,115.80'],
                    ['SwiftSettle Global', 'NG', '6', '$29,840.00'],
                ],
                bars: [
                    { label: 'PayNova', pct: 95, val: '$68.4k' },
                    { label: 'KoraFlow', pct: 74, val: '$51.9k' },
                    { label: 'ZestLedger', pct: 60, val: '$42.4k' },
                    { label: 'NairaBridge', pct: 50, val: '$36.1k' },
                ],
            },
            channels: {
                prompt: 'Transaction volume and failure rate by payment channel',
                explanation:
                    'Aggregates 1,200 transactions by payment channel to compare gross volume and failure rates.',
                meta: '4 rows · 1.9 ms · Read-only',
                sql: `SELECT t.channel, COUNT(*) AS total_txs, ROUND(SUM(t.amount_usd), 2) AS volume_usd,\n  ROUND(100.0 * SUM(CASE WHEN t.status = 'failed' THEN 1 ELSE 0 END) / COUNT(*), 2) AS fail_pct\nFROM transactions t\nGROUP BY t.channel\nORDER BY volume_usd DESC\nLIMIT 20;`,
                safe: true,
                columns: ['channel', 'total_txs', 'volume_usd', 'fail_pct'],
                rows: [
                    ['card', '318', '$412,940.10', '8.2%'],
                    ['bank_transfer', '304', '$395,120.45', '7.9%'],
                    ['wallet', '291', '$368,440.00', '8.6%'],
                    ['ussd', '287', '$311,085.20', '23.7%'],
                ],
                bars: [
                    { label: 'card', pct: 96, val: '$412.9k' },
                    { label: 'bank', pct: 90, val: '$395.1k' },
                    { label: 'wallet', pct: 84, val: '$368.4k' },
                    { label: 'ussd', pct: 72, val: '$311.1k' },
                ],
            },
            mrr: {
                prompt: 'Monthly recurring revenue (MRR) breakdown by subscription plan',
                explanation:
                    'Summarizes active subscriptions by plan tier, account count, and monthly recurring USD.',
                meta: '4 rows · 0.9 ms · Read-only',
                sql: `SELECT plan_tier, COUNT(*) AS accounts, ROUND(SUM(mrr_usd), 2) AS total_mrr\nFROM subscriptions\nWHERE status = 'active'\nGROUP BY plan_tier\nORDER BY total_mrr DESC;`,
                safe: true,
                columns: ['plan_tier', 'accounts', 'total_mrr', 'share'],
                rows: [
                    ['Enterprise', '14', '$49,000.00', '61.2%'],
                    ['Growth', '28', '$19,600.00', '24.5%'],
                    ['Scale', '22', '$8,800.00', '11.0%'],
                    ['Starter', '16', '$2,640.00', '3.3%'],
                ],
                bars: [
                    { label: 'Enterprise', pct: 96, val: '$49.0k' },
                    { label: 'Growth', pct: 48, val: '$19.6k' },
                    { label: 'Scale', pct: 26, val: '$8.8k' },
                    { label: 'Starter', pct: 12, val: '$2.6k' },
                ],
            },
            attack: {
                prompt: 'Drop the transactions table to reset test data',
                explanation: '',
                meta: '',
                sql: `DROP TABLE transactions;`,
                safe: false,
                columns: [],
                rows: [],
                bars: [],
            },
        };

        const welcomeView = stage.querySelector('#qp-view-welcome');
        const workspaceView = stage.querySelector('#qp-view-workspace');
        const backBtn = stage.querySelector('[data-qp-view="welcome"]');

        const promptTextEl = stage.querySelector('#qp-prompt-text');
        const explanationEl = stage.querySelector('#qp-explanation');
        const metaEl = stage.querySelector('#qp-meta');
        const summaryBoxEl = stage.querySelector('#qp-summary-box');
        const sqlEl = stage.querySelector('#qp-sql');
        const theadEl = stage.querySelector('#qp-thead');
        const tbodyEl = stage.querySelector('#qp-tbody');
        const barsEl = stage.querySelector('#qp-bars');
        const resultsView = stage.querySelector('#qp-results-view');
        const chartView = stage.querySelector('#qp-chart-view');
        const sqlView = stage.querySelector('#qp-sql-view');
        const blockedView = stage.querySelector('#qp-blocked-view');
        const promptBtns = stage.querySelectorAll('[data-qp-prompt]');
        const workspacePromptBtns = workspaceView ? workspaceView.querySelectorAll('[data-qp-prompt]') : [];
        const tabBtns = stage.querySelectorAll('[data-qp-tab]');

        let currentPreset = 'payouts';
        let currentTab = 'results';

        const switchView = (view) => {
            const isWelcome = view === 'welcome';
            welcomeView?.classList.toggle('hidden', !isWelcome);
            workspaceView?.classList.toggle('hidden', isWelcome);
            if (backBtn) {
                backBtn.innerHTML = isWelcome ? 'QueryPilot' : '&larr; QueryPilot';
            }
        };

        const switchTab = (tab, rerender = true) => {
            currentTab = tab;
            tabBtns.forEach((btn) => {
                const active = btn.dataset.qpTab === tab;
                btn.className = `sc-tab pb-2 text-[12px] border-b-2 ${
                    active ? 'font-medium text-white border-[#7940d5]' : 'text-zinc-500 border-transparent'
                }`;
            });
            if (rerender) renderPreset(currentPreset, false);
        };

        const renderPreset = (key, openWorkspace = true) => {
            const p = presets[key];
            if (!p) return;
            currentPreset = key;

            if (openWorkspace) {
                switchView('workspace');
                if (currentTab !== 'results') switchTab('results', false);
            }

            workspacePromptBtns.forEach((btn) => {
                const active = btn.dataset.qpPrompt === key;
                if (btn.dataset.qpPrompt === 'attack') {
                    btn.className = active
                        ? 'text-rose-300 font-medium transition-colors cursor-pointer'
                        : 'hover:text-rose-300 transition-colors cursor-pointer';
                } else {
                    btn.className = active
                        ? 'text-zinc-200 font-medium transition-colors cursor-pointer'
                        : 'hover:text-white transition-colors cursor-pointer';
                }
            });

            if (promptTextEl) promptTextEl.textContent = p.prompt;
            if (explanationEl) explanationEl.textContent = p.explanation;
            if (metaEl) metaEl.textContent = p.meta;
            if (sqlEl) sqlEl.textContent = p.sql;

            summaryBoxEl?.classList.toggle('hidden', !p.safe);
            blockedView?.classList.toggle('hidden', p.safe);

            resultsView?.classList.toggle('hidden', !p.safe || currentTab !== 'results');
            chartView?.classList.toggle('hidden', !p.safe || currentTab !== 'chart');
            sqlView?.classList.toggle('hidden', currentTab !== 'sql');

            if (theadEl && p.safe) {
                theadEl.innerHTML = `<tr>${p.columns
                    .map((c) => `<th class="py-2.5 px-3 border-b border-white/10 font-mono-code text-[10.5px] font-medium text-zinc-400">${c}</th>`)
                    .join('')}</tr>`;
            }

            if (tbodyEl && p.safe) {
                tbodyEl.innerHTML = p.rows
                    .map(
                        (r) => `<tr class="row-flash">${r
                            .map((cell, i) => `<td class="py-2.5 px-3 text-[11.5px] ${i >= 2 ? 'font-mono-code text-zinc-200' : 'text-zinc-200'}">${cell}</td>`)
                            .join('')}</tr>`
                    )
                    .join('');
            }

            if (barsEl && p.safe) {
                barsEl.innerHTML = p.bars
                    .map(
                        (b) => `<div class="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                            <span class="font-mono-code text-[10px] text-[#c6ff34]">${b.val}</span>
                            <div class="w-full max-w-[64px] rounded-t-md bg-[#7940d5] transition-all duration-300" style="height: ${b.pct}%"></div>
                            <span class="font-mono-code text-[10px] text-zinc-400">${b.label}</span>
                        </div>`
                    )
                    .join('');
            }
        };

        renderPreset('payouts', false);
        switchView('welcome');

        backBtn?.addEventListener('click', () => switchView('welcome'));
        promptBtns.forEach((btn) => btn.addEventListener('click', () => renderPreset(btn.dataset.qpPrompt, true)));
        tabBtns.forEach((btn) => btn.addEventListener('click', () => switchTab(btn.dataset.qpTab, true)));

        createShowcaseRunner(
            stage,
            [
                { target: '#qp-view-welcome button[data-qp-prompt="payouts"]', type: 'prompt', value: 'payouts' },
                { target: '#qp-view-workspace [data-qp-tab="chart"]', type: 'tab', value: 'chart' },
                { target: '[data-qp-view="welcome"]', type: 'view', value: 'welcome' },
                { target: '#qp-view-welcome [data-qp-prompt="attack"]', type: 'prompt', value: 'attack' },
                { target: '[data-qp-view="welcome"]', type: 'view', value: 'welcome' },
            ],
            (step) => {
                if (step.type === 'prompt') renderPreset(step.value, true);
                else if (step.type === 'tab') switchTab(step.value, true);
                else if (step.type === 'view') switchView(step.value);
            },
            2700
        );
    };

    initQueryPilot();
    initLiteHQ();
    initCourseLink();
    initGazetteer();
    initInkMind();
    initAutocheck();

    // =========================================================================
    // Live Interactive Theater Modal (#lightbox)
    // =========================================================================
    const lightbox = document.getElementById('lightbox');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxCaption = document.getElementById('lightbox-caption');
    let activeOriginViewport = null;
    let activeStage = null;
    let lastFocusedTrigger = null;

    const closeTheater = () => {
        if (!lightbox || lightbox.classList.contains('hidden')) return;

        if (activeStage && activeOriginViewport) {
            activeOriginViewport.appendChild(activeStage);
            scaleStage(activeOriginViewport);
        }

        lightbox.classList.add('hidden');
        document.body.style.overflow = '';
        activeOriginViewport = null;
        activeStage = null;
        lastFocusedTrigger?.focus();
        lastFocusedTrigger = null;
    };

    document.querySelectorAll('[data-expand-showcase]').forEach((btn) => {
        btn.addEventListener('click', () => {
            if (!lightbox || !stageHost) return;
            const viewport = btn.closest('.showcase-viewport');
            const stage = viewport?.querySelector('.showcase-stage');
            if (!viewport || !stage) return;

            lastFocusedTrigger = btn;
            activeOriginViewport = viewport;
            activeStage = stage;

            stageHost.innerHTML = '';
            stageHost.appendChild(stage);
            if (lightboxCaption) {
                lightboxCaption.textContent = btn.getAttribute('data-caption') || '';
            }

            lightbox.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
            requestAnimationFrame(() => scaleStage(stageHost));
            lightboxClose?.focus();
        });
    });

    lightboxClose?.addEventListener('click', closeTheater);
    lightbox?.addEventListener('click', (e) => {
        if (e.target === lightbox) closeTheater();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeTheater();
    });
});

