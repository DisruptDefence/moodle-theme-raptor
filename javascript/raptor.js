// RAPTOR: a course landing page with section tiles, and lesson pages shown as slides. Plain script, no build step.
// Without it (or in edit mode, or with "Read as a page") Moodle's own pages show unchanged.
(function () {
    'use strict';
    var fr = (document.documentElement.lang || '').indexOf('fr') === 0;
    var W = fr ? {start: 'Commencer', resume: 'Reprendre', review: 'Revoir', done: 'terminé', outline: 'Plan détaillé',
        tiles: 'Vue en tuiles', present: 'Présenter', exit: 'Quitter', read: 'Lire en page', slides: 'Diapositives',
        prev: 'Précédent', next: 'Suivant', back: 'Retour au cours', of: 'sur', items: 'activités', item: 'activité'}
        : {start: 'Start', resume: 'Resume', review: 'Review', done: 'done', outline: 'Full outline', tiles: 'Tiles',
            present: 'Present', exit: 'Exit', read: 'Read as a page', slides: 'Slides', prev: 'Back', next: 'Next',
            back: 'Back to the course', of: 'of', items: 'activities', item: 'activity'};
    var body = document.body;
    if (!body || body.classList.contains('editing')) { return; }
    // Login page: a light/dark switch (Moodle's own one is only in the user menu, after sign-in). Remembered in this browser.
    if (body.classList.contains('pagelayout-login')) {
        var root = document.documentElement, KEY = 'raptor-login-mode';
        var saved = null;
        try { saved = localStorage.getItem(KEY); } catch (e) { saved = null; }
        var systemDark = function () { return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches; };
        var mode = function () { return saved || (systemDark() ? 'dark' : 'light'); };
        var sw = document.createElement('button');
        sw.type = 'button';
        sw.className = 'rp-login-mode';
        var paint = function () {
            var dark = mode() === 'dark';
            root.setAttribute('data-bs-theme', dark ? 'dark' : 'light');
            sw.setAttribute('aria-pressed', dark ? 'true' : 'false');
            var label = fr ? (dark ? 'Passer au thème clair' : 'Passer au thème sombre') : (dark ? 'Switch to light theme' : 'Switch to dark theme');
            sw.setAttribute('aria-label', label);
            sw.title = label;
            sw.innerHTML = dark
                ? '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/></svg>'
                : '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/></svg>';
        };
        sw.addEventListener('click', function () {
            saved = mode() === 'dark' ? 'light' : 'dark';
            try { localStorage.setItem(KEY, saved); } catch (e) { /* private mode */ }
            paint();
        });
        paint();
        body.appendChild(sw);
    }
    var course = (body.className.match(/\bcourse-(\d+)\b/) || [])[1];
    var el = function (tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) { n.className = cls; }
        if (text !== undefined) { n.textContent = text; }
        return n;
    };
    var store = {
        get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
        set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* private mode */ } }
    };
    var bare = function (t) { return t.replace(/^(\s*\d+\.\s*)+/, '').trim(); };

    // The course page (this one, or fetched) as [{title, activities: [{name, url, done, type}]}].
    function outline(doc) {
        return Array.prototype.map.call(doc.querySelectorAll('li[data-for="section"]'), function (s) {
            var acts = Array.prototype.map.call(s.querySelectorAll('li[data-for="cmitem"]'), function (li) {
                var a = li.querySelector('a.aalink');
                if (!a) { return null; }
                var name = (li.querySelector('[data-activityname]') || {}).getAttribute
                    ? li.querySelector('[data-activityname]').getAttribute('data-activityname') : a.textContent.trim();
                var state = li.querySelector('.activity-completion button, [data-region="completion-info"] button, .activity-completion .badge');
                var done = !!state && (/success/.test(state.className) || /^\s*(done|termin)/i.test(state.textContent));
                return {name: name, url: a.href, done: done, type: (li.className.match(/modtype_(\w+)/) || [])[1] || ''};
            }).filter(Boolean);
            return {title: s.getAttribute('data-sectionname') || '', activities: acts};
        }).filter(function (s) { return s.activities.length; });
    }

    function landing() {
        var content = document.querySelector('#region-main .course-content');
        var secs = outline(document);
        if (!content || !secs.length) { return; }
        var all = [].concat.apply([], secs.map(function (s) { return s.activities; }));
        var n = all.filter(function (a) { return a.done; }).length;
        var pct = Math.round(100 * n / all.length);
        var next = all.filter(function (a) { return !a.done; })[0];
        var root = el('div', 'rp-landing');
        var hero = el('div', 'rp-hero');
        var h1 = document.querySelector('#page-header h1, h1');
        hero.appendChild(el('h2', 'rp-hero-title', h1 ? h1.textContent.trim() : document.title));
        var bar = el('div', 'rp-bar');
        bar.appendChild(el('span')).style.width = pct + '%';
        hero.appendChild(bar);
        hero.appendChild(el('p', 'rp-hero-meta', n + ' ' + W.of + ' ' + all.length + ' ' + W.done + ' · ' + pct + ' %'));
        var go = el('a', 'rp-btn rp-btn-gold', (!next ? W.review : n ? W.resume : W.start) + ' ▸');
        go.href = (next || all[0]).url;
        hero.appendChild(go);
        if (next) { hero.appendChild(el('span', 'rp-hero-next', next.name)); }
        root.appendChild(hero);
        var grid = el('div', 'rp-grid');
        var num = 0;
        secs.forEach(function (s) {
            var numbered = /^\s*\d+\./.test(s.title);
            if (numbered) { num++; }
            var d = s.activities.filter(function (a) { return a.done; }).length;
            var card = el('section', 'rp-card' + (d === s.activities.length ? ' rp-card-done' : ''));
            card.appendChild(el('div', 'rp-num', d === s.activities.length ? '✓' : numbered ? String(num) : 'i'));
            card.appendChild(el('h3', '', bare(s.title)));
            var ul = el('ul');
            s.activities.forEach(function (a) {
                var li = el('li', a.done ? 'rp-done' : '');
                var link = el('a', '', bare(a.name));
                link.href = a.url;
                li.appendChild(link);
                ul.appendChild(li);
            });
            card.appendChild(ul);
            var foot = el('div', 'rp-card-foot');
            foot.appendChild(el('span', '', d + '/' + s.activities.length));
            var mini = foot.appendChild(el('div', 'rp-bar'));
            mini.appendChild(el('span')).style.width = (100 * d / s.activities.length) + '%';
            card.appendChild(foot);
            grid.appendChild(card);
        });
        root.appendChild(grid);
        var toggle = el('button', 'rp-link');
        toggle.type = 'button';
        var show = function (tiles) {
            root.classList.toggle('rp-off', !tiles);
            body.classList.toggle('rp-tiles', tiles);
            toggle.textContent = tiles ? W.outline : W.tiles;
            store.set('rp-outline', tiles ? '' : '1');
        };
        toggle.addEventListener('click', function () { show(!body.classList.contains('rp-tiles')); });
        // No "Full outline" switch: the tiles are the course page (the course index drawer still lists everything).
        content.parentNode.insertBefore(root, content);
        show(true);
    }

    function deck() {
        var source = document.querySelector('#region-main .govern-training');
        if (!source || !course) { return; }
        var marking = source.querySelector('.govern-marking');
        var blocks = Array.prototype.filter.call(source.children, function (c) { return !c.classList.contains('govern-marking'); });
        if (!blocks.length) { body.classList.add('rp-ready'); return; }
        // One slide per section; a callout stays with what it comments on; a lone reference line becomes the footnote.
        // With the kit player (local_governtraining 0.7.0 loads window.GTPlayer on govern lesson pages) a cut page
        // (data-gt="2") is one slide per section.gt-slide; the player owns checks, scenes, fit. Without it: our own code below.
        var P = window.GTPlayer && typeof window.GTPlayer.enhance === 'function' ? window.GTPlayer : null;
        var cuts = source.getAttribute('data-gt') === '2' ? blocks.filter(function (b) { return b.classList.contains('gt-slide'); }) : [];
        var slides = [], notes = [];
        if (cuts.length) { slides = cuts.map(function (b) { return [b]; }); } else { blocks.forEach(function (b) {
            var small = b.tagName === 'SECTION' && !b.querySelector('h1,h2,h3,h4,img,table,ul,ol') && b.textContent.trim().length < 200
                && b.querySelector('em');
            if (small) { notes.push(b); } else if (b.tagName === 'ASIDE' && slides.length) { slides[slides.length - 1].push(b); } else { slides.push([b]); }
        }); }
        var title = (document.querySelector('#page-header h1, h1') || {}).textContent || document.title;
        var root = el('div', 'rp-deck govern-training');
        root.setAttribute('tabindex', '0');
        if (P) { root.classList.add('rp-player'); }
        var mark = function () { return marking ? root.appendChild(marking.cloneNode(true)) : null; };
        mark();
        var stage = root.appendChild(el('div', 'rp-stage'));
        var nodes = slides.map(function (group, i) {
            var s = stage.appendChild(el('article', 'rp-slide'));
            var inner = s.appendChild(el('div', 'rp-slide-in'));
            inner.appendChild(el('p', 'rp-kicker', title.trim()));
            group.forEach(function (b) { inner.appendChild(b.cloneNode(true)); });
            if (!(P && cuts.length)) { Array.prototype.forEach.call(inner.querySelectorAll('dl'), function (dl) {   // each term and its meaning: one card
                Array.prototype.slice.call(dl.querySelectorAll(':scope > dt')).forEach(function (dt) {
                    var card = el('div', 'rp-pair'), n = dt.nextElementSibling;
                    dl.insertBefore(card, dt);
                    card.appendChild(dt);
                    while (n && n.tagName === 'DD') { var after = n.nextElementSibling; card.appendChild(n); n = after; }
                });
            }); }
            // Ids go (the page keeps its own); not inside a scene's SVG, where <use href="#..."> points at symbols.
            Array.prototype.forEach.call(inner.querySelectorAll('[id]'), function (x) { if (!x.closest('svg')) { x.removeAttribute('id'); } });
            if (i === slides.length - 1) { notes.forEach(function (b) { inner.appendChild(b.cloneNode(true)).classList.add('rp-note'); }); }
            if (!cuts.length && group.length === 1 && !inner.querySelector('table,dl,img,ol') && inner.textContent.length < 600) { s.classList.add('rp-lead'); }
            if (inner.querySelector('.gt-check')) { s.classList.remove('rp-lead'); s.classList.add('rp-check-slide'); }
            if (inner.querySelector('.gt-scene')) { s.classList.add('rp-scene-slide'); }
            if (P) { P.enhance(inner); } else if (inner.querySelector('.gt-check')) { gtEnhance(inner); }  // checks and scenes: the player; else the marked block below
            return s;
        });
        mark();
        var nav = root.appendChild(el('nav', 'rp-nav'));
        var button = function (text, cls) { var b = el('button', 'rp-btn ' + (cls || ''), text); b.type = 'button'; return b; };
        var back = nav.appendChild(button('‹ ' + W.prev));
        var dots = nav.appendChild(el('div', 'rp-dots'));
        var count = nav.appendChild(el('span', 'rp-count'));
        var fwd = nav.appendChild(button(W.next + ' ›', 'rp-btn-gold'));
        var tools = nav.appendChild(el('div', 'rp-tools'));
        var present = tools.appendChild(button(W.present));
        var read = tools.appendChild(button(W.read));
        var progress = root.appendChild(el('div', 'rp-bar rp-progress')).appendChild(el('span'));
        var at = 0, order = [], here = -1;
        // A slide that does not fit gets smaller type, down to three quarters; past that it scrolls.
        var fit = function (slide) {
            var inner = slide.querySelector('.rp-slide-in'), k = 1;
            if (P) { P.fit(inner, {min: 0.75}); return; }
            inner.style.fontSize = '';
            var base = parseFloat(getComputedStyle(inner).fontSize);
            while (k > 0.75 && inner.scrollHeight > inner.clientHeight + 2) { k -= 0.05; inner.style.fontSize = (base * k) + 'px'; }
        };
        window.addEventListener('resize', function () { if (nodes && nodes[at]) { fit(nodes[at]); } });
        var step = function (to) {
            if (P && P.step(nodes[at], to > at ? 1 : -1)) { return; }   // a scene took the key: next or previous beat
            if (to >= 0 && to < nodes.length) { fromEnd = to < at; show(to); return; }
            var dir = to < 0 ? -1 : 1;
            var target = order[here + dir];
            if (target) { location.href = target.url + (dir < 0 ? '#last' : ''); } else { location.href = M.cfg.wwwroot + '/course/view.php?id=' + course; }
        };
        var entered = -1, fromEnd = false;   // fromEnd: we came back with the previous key, so a scene opens on its last beat
        var updatingHash = false;  // flag to prevent hash change loop
        var show = function (i, skipHash) {
            var from = at;
            at = i;
            nodes.forEach(function (s, k) {
                s.classList.toggle('rp-on', k === i);
                s.classList.toggle('rp-before', k < i);
                s.setAttribute('aria-hidden', k === i ? 'false' : 'true');
                s.inert = k !== i;
            });
            if (from !== i) { nodes[i].querySelector('.rp-slide-in').scrollTop = 0; }
            if (P && entered !== i) {   // a scene starts at its first beat (its last one when we come back to it)
                if (entered >= 0) { P.leave(nodes[entered]); }
                P.enter(nodes[i], {fromEnd: fromEnd});
                entered = i;
            }
            fromEnd = false;
            // Update URL hash to track current slide (1-indexed for user-facing URLs)
            if (!skipHash && from !== i && window.history && window.history.replaceState) {
                updatingHash = true;
                var hash = '#slide-' + (i + 1);
                window.history.replaceState(null, '', hash);
                setTimeout(function() { updatingHash = false; }, 50);
            }
            fit(nodes[i]);
            Array.prototype.forEach.call(dots.children, function (d, k) { d.classList.toggle('rp-on', k === i); });
            count.textContent = (i + 1) + ' / ' + nodes.length;
            progress.style.width = (order.length && here >= 0
                ? 100 * (here + (i + 1) / nodes.length) / order.length : 100 * (i + 1) / nodes.length) + '%';
            var last = i === nodes.length - 1, following = order[here + 1];
            fwd.textContent = (last ? (following ? bare(following.name) : W.back) : W.next) + ' ›';
        };
        nodes.forEach(function (s, k) {
            var d = dots.appendChild(el('button'));
            d.type = 'button';
            d.setAttribute('aria-label', W.slides + ' ' + (k + 1));
            d.addEventListener('click', function () { show(k); });
        });
        back.addEventListener('click', function () { step(at - 1); });
        fwd.addEventListener('click', function () { step(at + 1); });
        // Handle browser back/forward with hash navigation
        window.addEventListener('hashchange', function () {
            if (updatingHash) { return; }  // skip if we just set the hash ourselves
            var match = window.location.hash.match(/^#slide-(\d+)$/);
            if (match) {
                var slideNum = parseInt(match[1], 10) - 1;  // convert from 1-indexed to 0-indexed
                if (slideNum >= 0 && slideNum < nodes.length && slideNum !== at) {
                    show(slideNum, true);  // skipHash=true to prevent loop
                }
            }
        });
        // Initialize: show slide from hash on page load (e.g. #slide-3)
        (function() {
            var match = window.location.hash.match(/^#slide-(\d+)$/);
            if (match) {
                var slideNum = parseInt(match[1], 10) - 1;
                if (slideNum >= 0 && slideNum < nodes.length) {
                    show(slideNum, true);
                    return;
                }
            }
            // Check for #last from coming back from next page
            if (window.location.hash === '#last' && nodes.length > 0) {
                show(nodes.length - 1, true);
            }
        })();
        // "Present" fills the window and stays on from page to page (the browser's full screen ends at each new page).
        var immersive = function (on) {
            body.classList.toggle('rp-present', on);
            present.textContent = on ? W.exit : W.present;
            store.set('rp-present', on ? '1' : '');
            if (nodes && nodes[at]) { fit(nodes[at]); }
        };
        present.addEventListener('click', function () { immersive(!body.classList.contains('rp-present')); root.focus(); });
        var asPage = function (on) {
            body.classList.toggle('rp-slides', !on);
            root.classList.toggle('rp-off', on);
            toggle.hidden = !on;
            store.set('rp-page', on ? '1' : '');
            if (on) { immersive(false); }
        };
        var toggle = el('button', 'rp-link', W.slides);
        toggle.type = 'button';
        toggle.addEventListener('click', function () { asPage(false); });
        read.addEventListener('click', function () { asPage(true); });
        source.parentNode.insertBefore(toggle, source);
        source.parentNode.insertBefore(root, source);
        source.classList.add('rp-source');
        document.addEventListener('keydown', function (e) {
            if (!body.classList.contains('rp-slides') || e.altKey || e.ctrlKey || e.metaKey
                || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable) { return; }
            if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && e.target.tagName !== 'BUTTON')) { e.preventDefault(); step(at + 1); }
            else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); step(at - 1); }
            else if (e.key === 'Escape') { immersive(false); }
            else if (e.key === 'f' || e.key === 'F') { immersive(!body.classList.contains('rp-present')); }
        });
        var x0 = null;
        stage.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, {passive: true});
        stage.addEventListener('touchend', function (e) {
            var dx = x0 === null ? 0 : e.changedTouches[0].clientX - x0;
            if (Math.abs(dx) > 60 && !e.target.closest('table')) { step(at + (dx < 0 ? 1 : -1)); }
        });
        asPage(!!store.get('rp-page'));
        if (!store.get('rp-page')) { immersive(!!store.get('rp-present')); }
        show(location.hash === '#last' ? nodes.length - 1 : 0);
        root.focus({preventScroll: true});
        body.classList.add('rp-ready');
        window.scrollTo(0, 0);
        requestAnimationFrame(function () { fit(nodes[at]); window.scrollTo(0, 0); });
        // The order of the course's activities: for "next" past the last slide.
        fetch(M.cfg.wwwroot + '/course/view.php?id=' + course, {credentials: 'same-origin'}).then(function (r) { return r.text(); })
            .then(function (html) {
                var doc = new DOMParser().parseFromString(html, 'text/html');
                order = [].concat.apply([], outline(doc).map(function (s) { return s.activities; }));
                var id = new URLSearchParams(location.search).get('id');
                here = order.findIndex(function (a) { return new URL(a.url).searchParams.get('id') === id; });
                show(at);
            }).catch(function () { /* next stays "back to the course" */ });
    }

    // ── BEGIN confirmation checks (kit 0.244.0) ─────────────────────────────────────────────────────────
    // A lesson's quick check is plain HTML in the page (question, options, the answer in a <details>). Here it becomes large
    // buttons with instant feedback and a retry. No request, no storage, no grade: nothing leaves the page. Without this
    // script, or under "Read as a page", the static text (with the answer under "Show the answer") is what the learner reads.
    var G = fr ? {check: 'Vérifier la réponse', retry: 'Réessayer', ok: 'C\u2019est exact.', no: 'Pas tout à fait. Essayez encore.'}
        : {check: 'Check answer', retry: 'Try again', ok: 'That is right.', no: 'Not quite. Try again.'};
    function gtEnhance(scope) {
        Array.prototype.forEach.call(scope.querySelectorAll('.gt-check'), function (box) {
            var opts = box.querySelectorAll('.gt-check-options > li'), key = box.querySelectorAll('.gt-check-key > li');
            var list = box.querySelector('.gt-check-options'), answer = box.querySelector('.gt-check-answer');
            if (!list || !answer || !opts.length || opts.length !== key.length || box.getAttribute('data-gt-ready')) { return; }
            box.setAttribute('data-gt-ready', '1');
            var multi = box.getAttribute('data-gt-check') === 'multi';
            var explain = answer.querySelector('.gt-check-explain');
            var hint = box.querySelector('.gt-check-hint');
            var data = Array.prototype.map.call(opts, function (li, i) {
                var fb = key[i].querySelector('.gt-fb');
                return {text: li.textContent, right: key[i].classList.contains('gt-right'), fb: fb ? fb.cloneNode(true) : null};
            });
            answer.hidden = true;
            list.hidden = true;
            var group = el('div', 'gt-ui');
            group.setAttribute('role', multi ? 'group' : 'radiogroup');
            var q = box.querySelector('.gt-check-q');
            if (q) { group.setAttribute('aria-label', q.textContent.trim()); }
            var btns = data.map(function (d) {
                var b = el('button', 'gt-opt');
                b.type = 'button';
                b.setAttribute('role', multi ? 'checkbox' : 'radio');
                b.setAttribute('aria-checked', 'false');
                b.appendChild(el('span', 'gt-mark'));
                b.appendChild(el('span', 'gt-txt', d.text));
                group.appendChild(b);
                return b;
            });
            var out = el('div', 'gt-result');
            out.setAttribute('role', 'status');
            out.setAttribute('aria-live', 'polite');
            var go = el('button', 'rp-btn rp-btn-gold gt-go', G.check);
            go.type = 'button';
            go.disabled = true;
            var again = el('button', 'rp-btn gt-again', G.retry);
            again.type = 'button';
            again.hidden = true;
            var done = false;
            var picked = function () { return btns.filter(function (b) { return b.getAttribute('aria-checked') === 'true'; }); };
            var grade = function () {
                done = true;
                var ok = true, said = [];
                btns.forEach(function (b, i) {
                    var on = b.getAttribute('aria-checked') === 'true';
                    if (on !== data[i].right) { ok = false; }
                    b.disabled = true;
                    if (on) { b.classList.add(data[i].right ? 'gt-is-right' : 'gt-is-wrong'); if (!data[i].right && data[i].fb) { said.push(data[i].fb); } }
                });
                out.textContent = '';
                out.className = 'gt-result ' + (ok ? 'gt-ok' : 'gt-bad');
                out.appendChild(el('strong', '', (ok ? '\u2713 ' : '\u2717 ') + (ok ? G.ok : G.no)));
                if (ok && explain) { out.appendChild(explain.cloneNode(true)); }
                said.forEach(function (n) { var p = el('p', 'gt-fb'); while (n.firstChild) { p.appendChild(n.firstChild); } out.appendChild(p); });
                if (hint) { hint.hidden = true; }
                go.hidden = true;
                again.hidden = false;
                if (!ok) { again.focus(); }
            };
            var reset = function () {
                done = false;
                btns.forEach(function (b) { b.disabled = false; b.setAttribute('aria-checked', 'false'); b.classList.remove('gt-is-right', 'gt-is-wrong'); });
                out.textContent = '';
                out.className = 'gt-result';
                go.hidden = !multi;
                go.disabled = true;
                again.hidden = true;
                if (hint) { hint.hidden = false; }
                btns[0].focus();
            };
            btns.forEach(function (b) {
                b.addEventListener('click', function () {
                    if (done) { return; }
                    if (multi) { b.setAttribute('aria-checked', b.getAttribute('aria-checked') === 'true' ? 'false' : 'true'); go.disabled = !picked().length; }
                    else { b.setAttribute('aria-checked', 'true'); grade(); }
                });
            });
            go.hidden = !multi;
            go.addEventListener('click', function () { if (picked().length) { grade(); } });
            again.addEventListener('click', reset);
            var actions = el('div', 'gt-actions');
            actions.appendChild(go);
            actions.appendChild(again);
            list.parentNode.insertBefore(group, list);
            group.parentNode.insertBefore(actions, hint || answer);
            group.parentNode.insertBefore(out, hint || answer);
            // The deck's own keys (arrows, space, F) must not fire while a person answers.
            box.addEventListener('keydown', function (e) { if (/^(Arrow|Page|Home|End|f$|F$)/.test(e.key) || e.key === ' ') { e.stopPropagation(); } });
        });
    }
    // ── END confirmation checks ─────────────────────────────────────────────────────────────────────────

    // Doubled numbering ("1. 1. What is TACCIS") in the titles the theme shows: keep one number.
    var dedupe = function () {
        Array.prototype.forEach.call(document.querySelectorAll('.breadcrumb a, .breadcrumb li, #page-header h1, .courseindex .courseindex-link, .courseindex .courseindex-sectionname a, .courseindex-section-title a, .rp-kicker'), function (n) {
            if (n.children.length) { return; }
            var x = n.textContent;
            var y = x.replace(/^(\s*)(\d+)\.\s*\2\.\s+/, '$1$2. ');
            if (y !== x) { n.textContent = y; }
        });
        document.title = document.title.replace(/(\d+)\.\s*\1\.\s+/, '$1. ');
    };
    var start = function () {
        if ('scrollRestoration' in history) { history.scrollRestoration = 'manual'; }
        dedupe();
        var ci = document.querySelector('#courseindex, .courseindex');
        if (ci && window.MutationObserver) { var tm; new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(dedupe, 80); }).observe(ci, {childList: true, subtree: true}); }
        if (body.id === 'page-course-view-topics' || body.classList.contains('path-course-view')) { landing(); }
        if (body.classList.contains('path-mod-page')) { deck(); dedupe(); }
    };
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); } else { start(); }
}());
