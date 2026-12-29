// 點選單的 #連結 時，慢慢起步、加速、再緩緩停下
(function () {
    // 想調整快慢就改這兩個數字（毫秒）
    const MIN_DURATION = 1800; // 距離短時
    const MAX_DURATION = 3000; // 距離長時

    const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    let frame = null;

    function stop() {
        cancelAnimationFrame(frame);
        frame = null;
    }

    function glideTo(target) {
        stop();
        const startY = window.scrollY;
        // 每一格都重算終點，圖片或作品載入後位置變了也不會停錯
        const endY = () => Math.min(
            target.getBoundingClientRect().top + window.scrollY,
            document.documentElement.scrollHeight - window.innerHeight
        );
        const distance = Math.abs(endY() - startY);
        const duration = Math.min(MAX_DURATION, Math.max(MIN_DURATION, distance * 0.9));
        let startTime = null;

        function step(now) {
            if (startTime === null) startTime = now;
            const progress = Math.min((now - startTime) / duration, 1);
            window.scrollTo(0, startY + (endY() - startY) * ease(progress));
            frame = progress < 1 ? requestAnimationFrame(step) : null;
        }
        frame = requestAnimationFrame(step);
    }

    document.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest('a[href^="#"]');
        const target = link && document.getElementById(link.getAttribute('href').slice(1));
        if (!target) return;
        // 使用者在系統設定「減少動態效果」時，維持直接跳轉
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        event.preventDefault();
        if (location.hash !== link.hash) history.pushState(null, '', link.hash);
        target.setAttribute('tabindex', '-1');
        target.style.outline = 'none';
        target.focus({ preventScroll: true });
        glideTo(target);
    });

    // 捲動途中自己滑動或按鍵，就立刻交還控制
    ['wheel', 'touchstart', 'mousedown', 'keydown'].forEach(name =>
        window.addEventListener(name, stop, { passive: true }));
})();
