// MedCortico modern homepage interactions
(function () {
    'use strict';

    var body = document.body;
    var header = document.getElementById('siteHeader');
    var menuBtn = document.getElementById('menuBtn');
    var menu = document.getElementById('mobileMenu');

    // Icon markup: inline SVG from the page's sprite when it has one, else a Font Awesome <i>
    function icon(cls) {
        var name = cls.split(' fa-')[1];
        var sym = name && document.getElementById('fa-' + name);
        if (!sym) return '<i class="' + cls + '"></i>';
        return '<i class="ico" aria-hidden="true"><svg viewBox="' + sym.getAttribute('viewBox') + '"><use href="#fa-' + name + '"/></svg></i>';
    }

    // Mobile menu
    function setMenu(open) {
        body.classList.toggle('menu-open', open);
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    }
    if (menuBtn && menu) {
        menuBtn.addEventListener('click', function () {
            setMenu(!body.classList.contains('menu-open'));
        });
        menu.querySelectorAll('a').forEach(function (a) {
            a.addEventListener('click', function () { setMenu(false); });
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') setMenu(false);
        });
        window.addEventListener('resize', function () {
            if (window.innerWidth >= 960) setMenu(false);
        });
    }

    // Header state on scroll
    function onScroll() {
        if (header) header.classList.toggle('scrolled', window.scrollY > 20);
    }
    requestAnimationFrame(onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });

    // YouTube: thumbnail until tapped, then the real player (no YouTube cookies or scripts on page load)
    document.querySelectorAll('.yt-facade').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var f = document.createElement('iframe');
            f.src = 'https://www.youtube-nocookie.com/embed/' + btn.getAttribute('data-yt') + '?autoplay=1';
            f.title = btn.getAttribute('aria-label').replace(/^Play /, '');
            f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
            f.allowFullscreen = true;
            btn.replaceWith(f);
        });
    });

    // Third-party embeds (e.g. Google Forms) load on the visitor's first scroll/tap, not during page load
    var lazyFrames = document.querySelectorAll('iframe[data-src]');
    if (lazyFrames.length) {
        var loadFrames = function () {
            lazyFrames.forEach(function (f) { if (!f.src) f.src = f.getAttribute('data-src'); });
            ['scroll', 'pointerdown', 'keydown', 'touchstart'].forEach(function (e) { removeEventListener(e, loadFrames); });
        };
        ['scroll', 'pointerdown', 'keydown', 'touchstart'].forEach(function (e) { addEventListener(e, loadFrames, { passive: true }); });
        if (location.hash) loadFrames();
    }

    // Waveform bars
    document.querySelectorAll('[data-wave]').forEach(function (wave) {
        var n = parseInt(wave.getAttribute('data-wave'), 10) || 22;
        for (var i = 0; i < n; i++) {
            var bar = document.createElement('i');
            bar.style.animationDelay = (-(i * 0.09) % 1.2).toFixed(2) + 's';
            bar.style.height = (30 + Math.round(Math.abs(Math.sin(i * 0.7)) * 70)) + '%';
            wave.appendChild(bar);
        }
    });

    // Count-up numbers
    function countUp(el) {
        var target = parseInt(el.getAttribute('data-count'), 10);
        var suffix = el.getAttribute('data-suffix') || '';
        var start = null;
        var dur = 1400;
        function step(ts) {
            if (!start) start = ts;
            var p = Math.min((ts - start) / dur, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(target * eased) + suffix;
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Reveal on scroll
    var targets = document.querySelectorAll('.reveal, .card');
    if ('IntersectionObserver' in window && !reduce) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var el = entry.target;
                el.classList.add('in');
                var n = el.querySelector('[data-count]');
                if (n) countUp(n);
                io.unobserve(el);
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
        targets.forEach(function (el) { io.observe(el); });
    } else {
        targets.forEach(function (el) { el.classList.add('in'); });
    }

    // Phone story: a small clinic's day
    var scenes = document.querySelectorAll('.scene');
    var bars = document.querySelectorAll('.story-bars i');
    var toast = document.getElementById('storyToast');
    var toasts = [
        ['fas fa-calendar-check', '#e3fbf6', '#0b8a72', 'Booked while you slept', 'Prepaid from Instagram'],
        ['fas fa-microphone', '#eaf0ff', '#2f6bff', 'No typing needed', 'Speak, get a report'],
        ['fab fa-whatsapp', '#e6f9ee', '#1a9e4f', 'Like a hospital desk', 'Bills go out instantly'],
        ['fas fa-mug-hot', '#fff3df', '#b5730f', 'Home on time', 'The day closes itself']
    ];
    var DUR = 3200;
    if (scenes.length && !reduce) {
        var cur = 0;
        var phone = document.querySelector('.phone');
        if (phone) phone.style.setProperty('--story-dur', DUR + 'ms');
        function show(i) {
            scenes.forEach(function (sc, j) {
                sc.classList.toggle('active', j === i);
                sc.classList.toggle('leaving', j === (i + scenes.length - 1) % scenes.length && j !== i);
            });
            bars.forEach(function (b, j) {
                b.classList.remove('run');
                b.classList.toggle('done', j < i);
            });
            void bars[i].offsetWidth;
            bars[i].classList.add('run');
            if (toast) {
                var t = toasts[i];
                toast.innerHTML = '<span class="ic" style="background:' + t[1] + ';color:' + t[2] + '">' + icon(t[0]) + '</span>' +
                    '<span><b>' + t[3] + '</b><small>' + t[4] + '</small></span>';
                toast.classList.remove('pop');
                void toast.offsetWidth;
                toast.classList.add('pop');
            }
        }
        requestAnimationFrame(function () { show(0); });
        setInterval(function () {
            cur = (cur + 1) % scenes.length;
            show(cur);
        }, DUR);
    } else if (toast) {
        toast.style.opacity = 1;
    }

    // Gated homepage: sections open one at a time as the visitor taps
    var gates = document.querySelectorAll('.gate');
    gates.forEach(function (g) { g.classList.add('locked'); });

    function scrollToEl(el) {
        var top = el.getBoundingClientRect().top + window.scrollY - 84;
        window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    }
    function unlock(ids) {
        var first = null;
        ids.split(',').forEach(function (id) {
            var el = document.getElementById(id.trim());
            if (!el) return;
            if (el.classList.contains('locked')) {
                el.classList.remove('locked');
                el.classList.add('opening');
                el.querySelectorAll('.reveal').forEach(function (r) { r.classList.add('in'); });
            }
            if (!first) first = el;
        });
        if (first) { void first.offsetHeight; scrollToEl(first); }
        return first;
    }

    // Chats: each .chat plays its messages step by step; the visitor taps replies
    function wait(ms) { return new Promise(function (r) { setTimeout(r, reduce ? 0 : ms); }); }

    function makeChat(el) {
        var body = el.querySelector('.chat-body');
        var reply = el.querySelector('.chat-reply');
        var typing = el.querySelector('.typing');
        var steps = [];
        var started = false;
        body.querySelectorAll('.msg').forEach(function (m) {
            var s = parseInt(m.getAttribute('data-step'), 10);
            (steps[s] = steps[s] || []).push(m);
            m.hidden = true;
        });
        function keepReplyInView() {
            var target = (dock && dock.querySelector('[data-product]:not([hidden])')) ? dock : reply;
            var r = target.getBoundingClientRect();
            var over = r.bottom - window.innerHeight + (window.innerWidth < 640 ? 96 : 24);
            var box = el.getBoundingClientRect();
            var onScreen = box.top < window.innerHeight && box.bottom > 0 && over < 320;
            if (over > 0 && onScreen) window.scrollBy({ top: over, behavior: reduce ? 'auto' : 'smooth' });
        }
        function chip(label, onTap) {
            reply.innerHTML = '';
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'reply-chip';
            b.innerHTML = label + ' ' + icon('fas fa-paper-plane');
            b.addEventListener('click', function () { reply.innerHTML = ''; flushProducts(); onTap(); });
            reply.appendChild(b);
        }
        var dock = el.parentNode.querySelector('.chat-products');
        if (dock) dock.querySelectorAll('[data-product]').forEach(function (p) { p.hidden = true; });
        // Explore buttons wait until the visitor taps the next reply, so the reply chip stays the obvious next step
        var pending = [];
        function flushProducts() {
            pending.forEach(function (btn) { if (btn.hidden) { btn.hidden = false; btn.classList.add('pop'); } });
            pending = [];
        }
        function show(m) {
            body.insertBefore(m, typing);
            m.hidden = false;
            var prods = m.getAttribute('data-product');
            if (prods && dock) {
                prods.split(',').forEach(function (key) {
                    var btn = dock.querySelector('[data-product="' + key.trim() + '"]');
                    if (btn && btn.hidden) pending.push(btn);
                });
            }
            keepReplyInView();
        }
        function playStep(i) {
            var chain = Promise.resolve();
            var firstReply = true;
            steps[i].forEach(function (m) {
                chain = chain.then(function () {
                    body.appendChild(typing);
                    if (m.classList.contains('me')) { show(m); return wait(700); }
                    typing.hidden = false;
                    keepReplyInView();
                    var pause = Math.min(2800, 1000 + m.textContent.length * 18);
                    if (firstReply) { pause = 450; firstReply = false; }
                    return wait(pause).then(function () {
                        typing.hidden = true;
                        show(m);
                        return wait(900);
                    });
                });
            });
            chain.then(function () {
                var next = steps[i + 1];
                if (next) {
                    chip(next[0].innerHTML, function () { playStep(i + 1); });
                } else if (el.getAttribute('data-final-auto')) {
                    reply.classList.add('done');
                    wait(900).then(function () {
                        var t = document.querySelector(el.getAttribute('data-final-auto'));
                        if (t) scrollToEl(t);
                    });
                    return;
                } else if (el.getAttribute('data-final-label')) {
                    chip(el.getAttribute('data-final-label'), function () {
                        var href = el.getAttribute('data-final-href');
                        if (href && /^https?:/.test(href)) { window.open(href, '_blank', 'noopener'); return; }
                        if (href && href.charAt(0) !== '#') { window.location.href = href; return; }
                        if (href) { var t = document.querySelector(href); if (t) scrollToEl(t); return; }
                        unlock(el.getAttribute('data-final-unlock'));
                    });
                } else {
                    reply.classList.add('done');
                }
                keepReplyInView();
            });
        }
        return {
            start: function () {
                if (started || !steps.length) return;
                started = true;
                wait(250).then(function () { playStep(0); });
            }
        };
    }

    var chats = {};
    if (gates.length) {
        document.querySelectorAll('.chat').forEach(function (el) {
            var sec = el.closest('section');
            if (sec && sec.id) chats[sec.id] = makeChat(el);
        });
    } else {
        // Inner pages: a chat starts playing once it scrolls into view
        document.querySelectorAll('.chat').forEach(function (el) {
            var c = makeChat(el);
            if ('IntersectionObserver' in window) {
                var co = new IntersectionObserver(function (en) {
                    if (en[0].isIntersecting) { c.start(); co.disconnect(); }
                }, { threshold: 0.35 });
                co.observe(el);
            } else { c.start(); }
        });
    }

    document.querySelectorAll('[data-unlock]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var ids = btn.getAttribute('data-unlock');
            unlock(ids);
            btn.classList.add('used');
            ids.split(',').forEach(function (id) {
                if (chats[id.trim()]) chats[id.trim()].start();
            });
        });
    });

    // Year
    var y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
})();
