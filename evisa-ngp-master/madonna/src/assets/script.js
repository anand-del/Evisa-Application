customScript = function () {
    return {
        cardToggle: function () {
            const flipCard = document.getElementById('flipCard');
            if (flipCard.classList.contains('active')) {
                flipCard.classList.remove('active');
            } else {
                flipCard.classList.add('active');
            }
            flipCard.classList.add('flip-scale');
            setTimeout(() => {
                flipCard.classList.remove('flip-scale');
            }, 1200);
        },
        sidebarOpen: function () {
            const sidebar = document.getElementById('sidebarLeft');
            sidebar.classList.add('active');
        },
        sidebarClose: function () {
            const sidebar = document.getElementById('sidebarLeft');
            sidebar.classList.remove('active');
        },
        sidebarSticky: function () {
            const sidebar = document.getElementById('sidebarLeft');
            sidebar.classList.toggle('pin');
            const pin = document.getElementById('pin');
            pin.children[0].classList.toggle('active');
            const sidenav = document.getElementsByClassName('sidenav')[0];
            sidenav.classList.toggle('active');
        },
        themeChange: function () {
            const html = document.getElementsByTagName('html')[0];
            const theme = document.querySelector('.theme');
            html.classList.toggle('black-theme');
            theme.querySelector('.fa').classList.toggle('fa-moon-o');
        }
    };
}();