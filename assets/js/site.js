// Shared site interactions: mobile menu, services dropdown, email copy
(function () {
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.toggle('hidden');
      mobileBtn.setAttribute('aria-expanded', String(!isHidden));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const servicesBtn = document.getElementById('services-dropdown-btn');
  const servicesMenu = document.getElementById('services-dropdown-menu');

  if (servicesBtn && servicesMenu) {
    const closeDropdown = () => {
      servicesMenu.classList.add('hidden');
      servicesBtn.setAttribute('aria-expanded', 'false');
    };

    servicesBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isHidden = servicesMenu.classList.toggle('hidden');
      servicesBtn.setAttribute('aria-expanded', String(!isHidden));
    });

    document.addEventListener('click', (e) => {
      if (!servicesMenu.contains(e.target) && !servicesBtn.contains(e.target)) {
        closeDropdown();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDropdown();
      }
    });
  }
})();

function copyEmail(buttonId = 'copy-email-btn') {
  const email = 'kanangandhi62@gmail.com';
  const btn = document.getElementById(buttonId);
  if (!navigator.clipboard) return;
  navigator.clipboard.writeText(email).then(() => {
    if (btn) {
      const original = btn.innerHTML;
      btn.innerHTML = '<span style="color:#22C55E;">✓ Address copied!</span>';
      setTimeout(() => {
        btn.innerHTML = original;
      }, 2500);
    }
  });
}
