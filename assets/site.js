// Shared UI behavior for The Immortal Vault

export function initNavigation() {
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobile-menu');
    if (!hamburger || !mobileMenu) return;

    const toggle = (forceOpen) => {
        const isOpen = typeof forceOpen === 'boolean'
            ? forceOpen
            : !mobileMenu.classList.contains('open');
        hamburger.classList.toggle('open', isOpen);
        mobileMenu.classList.toggle('open', isOpen);
        hamburger.setAttribute('aria-expanded', String(isOpen));
        document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    hamburger.addEventListener('click', () => toggle());
    mobileMenu.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => toggle(false));
    });
}

export async function loadLatestDispatches(containerId, limit = 3) {
    const grid = document.getElementById(containerId);
    if (!grid) return;

    const PROJECT_ID = 'xeqvf5vl';
    const DATASET = 'production';
    const API_VER = '2023-10-01';

    const query = encodeURIComponent(
        `*[_type == "post"] | order(publishedAt desc)[0...${limit}] {
            title,
            slug,
            publishedAt,
            "excerpt": coalesce(excerpt, pt::text(body))
        }`
    );

    const url = `https://${PROJECT_ID}.api.sanity.io/v${API_VER}/data/query/${DATASET}?query=${query}`;

    try {
        const res = await fetch(url);
        const data = await res.json();
        const posts = data.result || [];

        if (!posts.length) {
            grid.innerHTML = `
                <a href="/dispatch" class="dispatch-card">
                    <div class="dispatch-card-date">Creature Feature Lab</div>
                    <div class="dispatch-card-title">Studio News</div>
                    <div class="dispatch-card-excerpt">Notes from development, film sets, and upcoming releases.</div>
                    <div class="dispatch-card-read">Browse News &rarr;</div>
                </a>`;
            return;
        }

        grid.innerHTML = posts.map((p) => {
            const date = p.publishedAt
                ? new Date(p.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                : 'News';
            const title = escapeHtml(p.title || 'Untitled');
            const slug = p.slug?.current ? encodeURIComponent(p.slug.current) : '';
            const rawExcerpt = (p.excerpt || 'Read the latest news from Creature Feature Lab.').trim();
            const excerpt = escapeHtml(rawExcerpt.length > 140 ? rawExcerpt.slice(0, 140) + '…' : rawExcerpt);

            return `
                <a href="/dispatch-post?slug=${slug}" class="dispatch-card">
                    <div class="dispatch-card-date">${escapeHtml(date)}</div>
                    <div class="dispatch-card-title">${title}</div>
                    <div class="dispatch-card-excerpt">${excerpt}</div>
                    <div class="dispatch-card-read">Read More &rarr;</div>
                </a>
            `;
        }).join('');
    } catch (err) {
        console.error('Sanity fetch failed:', err);
        grid.innerHTML = `
            <a href="/dispatch" class="dispatch-card">
                <div class="dispatch-card-date">Studio News</div>
                <div class="dispatch-card-title">Creature Feature Lab</div>
                <div class="dispatch-card-excerpt">Visit our news page to read recent studio updates and development notes.</div>
                <div class="dispatch-card-read">Go to News &rarr;</div>
            </a>`;
    }
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
