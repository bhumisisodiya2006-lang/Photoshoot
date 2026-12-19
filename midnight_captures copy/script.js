(() => {
    const $ = s => document.querySelector(s),
          $$ = s => [...document.querySelectorAll(s)];

    // Intersection Observer for scroll animations
    const io = new IntersectionObserver(e => e.forEach(x => {
        if (x.isIntersecting) {
            x.target.classList.add('in');
            io.unobserve(x.target);
        }
    }), { threshold: .14, rootMargin: '0px 0px -6% 0px' });

    $$('.rv,.tl,.count').forEach(e => io.observe(e));

    // Dynamic Navigation Rail Builder
    const secs = $$('main>section'),
          rail = $('.rail');

    rail.innerHTML = secs.map((s, i) => `<li><a href="#${s.id}"><span>${i && i < 8 ? '0' + i + ' · ' : ''}${s.dataset.label}</span><i></i></a></li>`).join('');

    const links = $$('.rail a');
    const so = new IntersectionObserver(e => e.forEach(x => {
        if (x.isIntersecting) links.forEach(l => l.classList.toggle('on', l.getAttribute('href') === '#' + x.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });

    secs.forEach(s => so.observe(s));

    // Progress Bar Indicator
    const bar = $('#bar');
    addEventListener('scroll', () => {
        bar.style.width = scrollY / (document.documentElement.scrollHeight - innerHeight) * 100 + '%';
    }, { passive: true });

    // Lightbox Modal Handler
    const imgs = $$('.f img'),
          lb = $('#lb'),
          li = $('#lb img'),
          lc = $('#lb p');
    let cur = 0;

    const show = i => {
        cur = (i + imgs.length) % imgs.length;
        li.src = imgs[cur].src;
        li.alt = imgs[cur].alt;
        lc.textContent = imgs[cur].dataset.cap || '';
    };

    imgs.forEach((m, i) => m.closest('.f').addEventListener('click', () => {
        show(i);
        lb.hidden = false;
        document.body.style.overflow = 'hidden';
    }));

    const close = () => {
        lb.hidden = true;
        document.body.style.overflow = '';
    };

    $('#lb .x').onclick = close;
    $('#lb .p').onclick = () => show(cur - 1);
    $('#lb .n').onclick = () => show(cur + 1);
    lb.addEventListener('click', e => { if (e.target === lb) close(); });

    addEventListener('keydown', e => {
        if (lb.hidden) return;
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowLeft') show(cur - 1);
        if (e.key === 'ArrowRight') show(cur + 1);
    });

    // Ambient Audio Synthesizer
    let ac, g, on = 0;
    const b = $('#snd');

    b.onclick = () => {
        on = !on;
        if (on && !ac) {
            ac = new (window.AudioContext || window.webkitAudioContext)();
            g = ac.createGain();
            g.gain.value = 0;
            const f = ac.createBiquadFilter();
            f.type = 'lowpass';
            f.frequency.value = 700;
            f.connect(g);
            g.connect(ac.destination);
            
            [55, 82.4, 110, 164.8].forEach((hz, i) => {
                const o = ac.createOscillator(),
                      v = ac.createGain();
                o.type = i % 2 ? 'triangle' : 'sine';
                o.frequency.value = hz;
                v.gain.value = .5 / (i + 1);
                const l = ac.createOscillator(),
                      lg = ac.createGain();
                l.frequency.value = .05 + i * .03;
                lg.gain.value = .15;
                l.connect(lg);
                lg.connect(v.gain);
                o.connect(v);
                v.connect(f);
                o.start();
                l.start();
            });

            setInterval(() => {
                if (!on) return;
                const t = ac.currentTime,
                      o = ac.createOscillator(),
                      v = ac.createGain();
                o.frequency.value = 1800;
                v.gain.setValueAtTime(.012, t);
                v.gain.exponentialRampToValueAtTime(.0001, t + .05);
                o.connect(v);
                v.connect(ac.destination);
                o.start(t);
                o.stop(t + .06);
            }, 1000);
        }
        if (ac) {
            ac.resume();
            g.gain.linearRampToValueAtTime(on ? .09 : 0, ac.currentTime + 1.5);
        }
        b.textContent = on ? 'Sound on' : 'Sound off';
        b.setAttribute('aria-pressed', !!on);
    };
})();