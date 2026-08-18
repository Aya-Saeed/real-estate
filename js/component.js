function setActiveNav() {

    const currentPage =
        window.location.pathname.split('/').pop() ||
        'index.html';

    document.querySelectorAll('.nav-link').forEach(link => {

        const linkPage =
            new URL(link.href, window.location.href)
                .pathname
                .split('/')
                .pop() || 'index.html';

        link.classList.toggle('active',
            linkPage === currentPage)

    })

}

async function loadComponent(selector, file) {

    const container = document.querySelector(selector);

    if (!container) return;

    try {

        const response = await fetch(file);

        if (!response.ok) {

            throw new Error(`Failed to load ${file}`)

        }

        container.innerHTML = await response.text()

        if (selector === '#navbar') {

            setActiveNav()

        }

    } catch (error) {

        console.log(error);


    }

}

loadComponent('#navbar', './components/navbar.html');
loadComponent('#footer', './components/footer.html');