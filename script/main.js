/* ============================================================
   PREMIUM LOADING SCREEN V3 — $5K EDITION
   All 12 FiveM NUI events + Particles + Music Player
   ============================================================ */
(function () {
    'use strict';

    // ============================================================
    // DOM
    // ============================================================
    const $ = id => document.getElementById(id);
    const audio         = $('audioPlayer');
    const muteLabel     = $('muteLabel');
    const muteCtrl      = $('muteCtrl');
    const songname      = $('songname');
    const progressFill  = $('progressFill');
    const statusText    = $('statusText');
    const pctText       = $('pctText');
    const detailText    = $('detailText');
    const activityLog   = $('activityLog');
    const resCount      = $('resCount');
    const volFill       = $('volFill');

    // ============================================================
    // PARTICLES (Canvas)
    // ============================================================
    const canvas = $('particleCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    const PARTICLE_COUNT = 60;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.3;
            this.vy = (Math.random() - 0.5) * 0.3;
            this.radius = Math.random() * 2 + 0.5;
            this.opacity = Math.random() * 0.4 + 0.1;
            this.life = Math.random() * 400 + 200;
            this.maxLife = this.life;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.life--;
            if (this.life <= 0 || this.x < -10 || this.x > canvas.width + 10 || this.y < -10 || this.y > canvas.height + 10) {
                this.reset();
            }
        }
        draw() {
            const fadeRatio = Math.min(this.life / this.maxLife, (this.maxLife - this.life) / 60);
            const alpha = this.opacity * Math.min(fadeRatio, 1);
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(14, 165, 233, ${alpha})`;
            ctx.fill();
        }
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

    // Draw lines between nearby particles
    function drawConnections() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120) {
                    const alpha = (1 - dist / 120) * 0.08;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(14, 165, 233, ${alpha})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        drawConnections();
        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // ============================================================
    // AUDIO SYSTEM
    // ============================================================
    const songs = {
        1: { src: 'song/song1.mp3', name: 'Rambo — Non-copyrighted Vol.1' },
        2: { src: 'song/song2.mp3', name: 'Rambo — Non-copyrighted Vol.2' },
        3: { src: 'song/song3.mp3', name: 'Rambo — Non-copyrighted Vol.3' }
    };
    let currentSong = Math.floor(Math.random() * 3) + 1;

    function loadSong(num) {
        currentSong = num;
        audio.src = songs[num].src;
        songname.textContent = songs[num].name;
        audio.play().catch(() => {});
    }

    function nextSong() {
        currentSong = currentSong >= 3 ? 1 : currentSong + 1;
        loadSong(currentSong);
        unmute();
    }

    function prevSong() {
        currentSong = currentSong <= 1 ? 3 : currentSong - 1;
        loadSong(currentSong);
        unmute();
    }

    function unmute() {
        audio.muted = false;
        if (audio.paused) audio.play().catch(() => {});
        muteLabel.textContent = 'Mute';
        muteCtrl.classList.add('active');
        document.body.classList.remove('audio-paused');
    }

    function toggleMute() {
        if (audio.paused || audio.muted) {
            unmute();
        } else {
            audio.pause();
            audio.muted = true;
            muteLabel.textContent = 'Unmute';
            muteCtrl.classList.remove('active');
            document.body.classList.add('audio-paused');
        }
    }

    function updateVolDisplay() {
        volFill.style.width = Math.round(audio.volume * 100) + '%';
    }

    audio.volume = 0.2;
    loadSong(currentSong);
    updateVolDisplay();

    // Keyboard
    window.addEventListener('keydown', function (e) {
        if (e.code === 'Space') { e.preventDefault(); toggleMute(); }
    });
    window.addEventListener('keyup', function (e) {
        if (e.code === 'ArrowUp') { audio.volume = Math.min(audio.volume + 0.05, 1); updateVolDisplay(); }
        else if (e.code === 'ArrowDown') { audio.volume = Math.max(audio.volume - 0.05, 0); updateVolDisplay(); }
        else if (e.code === 'ArrowRight') { nextSong(); }
        else if (e.code === 'ArrowLeft') { prevSong(); }
    });

    // ============================================================
    // SOCIAL LINK HELPER
    // ============================================================
    window.openLink = function (url) {
        if (window.invokeNative) {
            window.invokeNative('openUrl', url);
        } else {
            window.open(url, '_blank');
        }
    };

    // ============================================================
    // STATE
    // ============================================================
    let loadFraction = 0;
    let totalDataFiles = 0;
    let doneDataFiles = 0;
    let totalInitFuncs = 0;
    let doneInitFuncs = 0;
    let logCount = 0;
    const MAX_LOG = 60;

    function addLog(text, dotClass) {
        if (logCount >= MAX_LOG) {
            const first = activityLog.querySelector('.log-entry');
            if (first) first.remove();
        }
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        entry.innerHTML = `<span class="log-dot ${dotClass || ''}"></span><span>${text}</span>`;
        activityLog.appendChild(entry);
        logCount++;
        activityLog.scrollTop = activityLog.scrollHeight;
    }

    function setStatus(text) {
        statusText.classList.add('fade');
        setTimeout(() => {
            statusText.textContent = text;
            statusText.classList.remove('fade');
        }, 350);
    }

    function setProgress(frac) {
        loadFraction = frac;
        const pct = Math.min(Math.round(frac * 100), 100);
        progressFill.style.width = pct + '%';
        pctText.textContent = pct + '%';
    }

    // ============================================================
    // WELCOME TEXT
    // ============================================================
    const welcomes = [
        'Explore the mysteries of our new city.',
        'Welcome to your new adventure.',
        'Start your thrilling journey now!',
        'Dive into your next great adventure!',
        'Set sail on your newest quest!',
        'Your story begins here.',
        'Ready to make your mark?'
    ];
    $('welcomeText').textContent = welcomes[Math.floor(Math.random() * welcomes.length)];

    // ============================================================
    // #12: HANDOVER DATA — window.nuiHandoverData
    // ============================================================
    window.addEventListener('DOMContentLoaded', function () {
        if (window.nuiHandoverData) {
            const d = window.nuiHandoverData;
            $('playerName').innerText = d.name || 'Player';
            if (d.serverAddress) $('srvAddr').textContent = d.serverAddress;
            if (d.serverName) $('srvName').textContent = d.serverName;
            if (d.playerCount !== undefined) $('plrCount').textContent = d.playerCount;
            if (d.maxPlayers) $('plrMax').textContent = d.maxPlayers;
            const meta = $('connectionMeta');
            if (meta && d.serverAddress) meta.textContent = d.serverAddress;
            addLog('Handover received — welcome ' + (d.name || 'Player'), '');
        } else {
            // Browser test mode
            $('playerName').innerText = 'Player';
            $('srvAddr').textContent = '127.0.0.1:30120';
            $('plrCount').textContent = '42';
            $('plrMax').textContent = '64';
            $('connectionMeta').textContent = '127.0.0.1:30120';
            addLog('Browser test mode active', '');
            simulateForTesting();
        }
    });

    // ============================================================
    // ALL 11 NUI MESSAGE EVENTS
    // ============================================================
    window.addEventListener('message', function (e) {
        if (!e.data || !e.data.eventName) return;
        const d = e.data;

        switch (d.eventName) {

            // #1 loadProgress
            case 'loadProgress':
                setProgress(d.loadFraction);
                if (d.loadFraction < 0.2) setStatus('CONNECTING');
                else if (d.loadFraction < 0.45) setStatus('LOADING RESOURCES');
                else if (d.loadFraction < 0.7) setStatus('BUILDING WORLD');
                else if (d.loadFraction < 0.95) setStatus('ALMOST READY');
                else setStatus('FINALIZING');
                break;

            // #2 onLogLine
            case 'onLogLine':
                if (d.message) {
                    detailText.textContent = d.message;
                    addLog(d.message, '');
                }
                break;

            // #3 startDataFileEntries
            case 'startDataFileEntries':
                totalDataFiles = d.count || 0;
                doneDataFiles = 0;
                resCount.textContent = totalDataFiles + ' files';
                addLog('Streaming ' + totalDataFiles + ' data files...', 'df');
                detailText.textContent = 'Processing ' + totalDataFiles + ' data files...';
                break;

            // #4 onDataFileEntry
            case 'onDataFileEntry':
                doneDataFiles++;
                const fname = d.name || ('File #' + doneDataFiles);
                const newTag = d.isNew ? ' [NEW]' : '';
                detailText.textContent = fname + newTag;
                resCount.textContent = doneDataFiles + '/' + totalDataFiles;
                if (doneDataFiles <= 3 || doneDataFiles % 15 === 0 || doneDataFiles === totalDataFiles) {
                    addLog(fname + newTag, 'df');
                }
                break;

            // #5 endDataFileEntries
            case 'endDataFileEntries':
                addLog('All data files loaded (' + doneDataFiles + ')', 'done');
                detailText.textContent = 'Data files loaded.';
                break;

            // #6 performMapLoadFunction
            case 'performMapLoadFunction':
                addLog('Map load #' + (d.idx !== undefined ? d.idx : '?'), 'map');
                detailText.textContent = 'Loading map (idx: ' + (d.idx !== undefined ? d.idx : '?') + ')...';
                break;

            // #7 startInitFunction
            case 'startInitFunction':
                addLog('Init: ' + (d.type || 'unknown'), 'init');
                setStatus('INITIALIZING');
                detailText.textContent = 'Init functions: ' + (d.type || '');
                break;

            // #8 startInitFunctionOrder
            case 'startInitFunctionOrder':
                totalInitFuncs = d.count || 0;
                doneInitFuncs = 0;
                resCount.textContent = totalInitFuncs + ' funcs (order ' + (d.order ?? '?') + ')';
                addLog('Order ' + (d.order ?? '?') + ': ' + totalInitFuncs + ' [' + (d.type || '') + ']', 'init');
                break;

            // #9 initFunctionInvoking
            case 'initFunctionInvoking':
                doneInitFuncs++;
                const fnName = d.name || ('Func #' + (d.idx ?? doneInitFuncs));
                detailText.textContent = 'Running: ' + fnName;
                resCount.textContent = doneInitFuncs + '/' + totalInitFuncs;
                if (doneInitFuncs <= 3 || doneInitFuncs % 5 === 0 || doneInitFuncs === totalInitFuncs) {
                    addLog('▸ ' + fnName, 'init');
                }
                break;

            // #10 initFunctionInvoked
            case 'initFunctionInvoked':
                detailText.textContent = 'Done: ' + (d.name || '');
                break;

            // #11 endInitFunction
            case 'endInitFunction':
                addLog('Init complete: ' + (d.type || 'all'), 'done');
                detailText.textContent = 'Initialization complete.';
                setStatus('READY');
                break;

            // CUSTOM (from SendLoadingScreenMessage)
            case 'customEvent':
                if (d.type === 'playerLoaded') {
                    setStatus('WELCOME');
                    setProgress(1);
                    detailText.textContent = d.message || 'Loaded!';
                    addLog(d.message || 'Player loaded', 'done');
                    setTimeout(() => document.body.classList.add('shutdown-active'), 800);
                }
                break;
        }
    });

    // ============================================================
    // FALLBACK STATUS ROTATION
    // ============================================================
    const fallbackTexts = ['JOINING SERVER', 'PREPARING ASSETS', 'ESTABLISHING CONNECTION', 'VERIFYING RESOURCES', 'LOADING MAP DATA'];
    let fbIdx = 0;
    setInterval(function () {
        if (loadFraction < 0.1) {
            fbIdx = (fbIdx + 1) % fallbackTexts.length;
            setStatus(fallbackTexts[fbIdx]);
        }
    }, 4000);

    // ============================================================
    // BROWSER TESTING SIMULATOR
    // ============================================================
    function simulateForTesting() {
        let frac = 0;
        const sim = setInterval(() => {
            frac += 0.015 + Math.random() * 0.025;
            if (frac > 1) frac = 1;
            window.postMessage({ eventName: 'loadProgress', loadFraction: frac }, '*');
            if (frac >= 1) clearInterval(sim);
        }, 250);

        setTimeout(() => window.postMessage({ eventName: 'onLogLine', message: 'Authenticating with Cfx.re...' }, '*'), 400);
        setTimeout(() => window.postMessage({ eventName: 'startDataFileEntries', count: 30 }, '*'), 1200);

        ['veh_adder.yft', 'mp_m_freemode.ymt', 'weaponcomponents.meta', 'handling.meta', 'vehicles.meta', 'peds.meta'].forEach((name, i) => {
            setTimeout(() => window.postMessage({ eventName: 'onDataFileEntry', name, type: i, isNew: i % 2 === 0 }, '*'), 1800 + i * 350);
        });

        setTimeout(() => window.postMessage({ eventName: 'endDataFileEntries' }, '*'), 4500);
        setTimeout(() => window.postMessage({ eventName: 'performMapLoadFunction', idx: 0 }, '*'), 5000);
        setTimeout(() => window.postMessage({ eventName: 'performMapLoadFunction', idx: 1 }, '*'), 5500);
        setTimeout(() => window.postMessage({ eventName: 'startInitFunction', type: 'INIT_CORE' }, '*'), 6000);
        setTimeout(() => window.postMessage({ eventName: 'startInitFunctionOrder', type: 'INIT_CORE', order: 1, count: 4 }, '*'), 6500);

        ['gameInit', 'loadCollisions', 'setupStreaming', 'initScripts'].forEach((name, i) => {
            setTimeout(() => window.postMessage({ eventName: 'initFunctionInvoking', type: 'INIT_CORE', name, idx: i }, '*'), 7000 + i * 600);
            setTimeout(() => window.postMessage({ eventName: 'initFunctionInvoked', type: 'INIT_CORE', name }, '*'), 7300 + i * 600);
        });

        setTimeout(() => window.postMessage({ eventName: 'endInitFunction', type: 'INIT_CORE' }, '*'), 10000);
        setTimeout(() => window.postMessage({ eventName: 'customEvent', type: 'playerLoaded', message: 'Welcome to Rambo\'s Roleplay!' }, '*'), 11500);
    }

})();
