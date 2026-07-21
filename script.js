/* ==========================================================================
   PORTFOLIO DYNAMIC ANIMATIONS & INTERACTION JAVASCRIPT
   NGUYỄN THỊ THU THẢO PORTFOLIO
   Includes 3D Mouse Tilt, Ambient Motion, Scroll Reveal & Interactive Carousels
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // 1. SCROLL REVEAL OBSERVER ANIMATION
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-zoom');

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // 2. RIPPLE EFFECT ON BUTTON CLICKS
  const buttons = document.querySelectorAll('.btn, .hero-stat-card, .skill-card, .role-chip, .floating-mini-pill');

  buttons.forEach(button => {
    button.addEventListener('click', function(e) {
      const circle = document.createElement('span');
      const diameter = Math.max(this.clientWidth, this.clientHeight);
      const radius = diameter / 2;

      const rect = this.getBoundingClientRect();
      circle.style.width = circle.style.height = `${diameter}px`;
      circle.style.left = `${e.clientX - rect.left - radius}px`;
      circle.style.top = `${e.clientY - rect.top - radius}px`;
      circle.style.position = 'absolute';
      circle.style.borderRadius = '50%';
      circle.style.background = 'rgba(255, 255, 255, 0.45)';
      circle.style.pointerEvents = 'none';
      circle.style.animation = 'rippleEffect 0.6s ease-out forwards';
      circle.classList.add('ripple-span');

      const existingRipple = this.querySelector('.ripple-span');
      if (existingRipple) {
        existingRipple.remove();
      }

      this.appendChild(circle);

      setTimeout(() => circle.remove(), 600);
    });
  });

  // 3. NAVBAR SCROLL DETECTOR & SMOOTH SCROLL
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    highlightActiveNav();
  });

  // ACTIVE NAV HIGHLIGHTING
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  function highlightActiveNav() {
    let scrollY = window.pageYOffset;
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');
      
      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  // 4. REUSABLE CAROUSEL INITIALIZER FUNCTION
  function setupCarousel(trackId, prevBtnId, nextBtnId, dotsId) {
    const carouselTrack = document.getElementById(trackId);
    const carouselPrev = document.getElementById(prevBtnId);
    const carouselNext = document.getElementById(nextBtnId);
    const carouselDotsContainer = document.getElementById(dotsId);

    if (!carouselTrack) return;

    const slides = Array.from(carouselTrack.children);
    let currentIndex = 0;

    function getVisibleSlidesCount() {
      if (window.innerWidth <= 768) return 1;
      if (window.innerWidth <= 1024) return 2;
      return 3;
    }

    function getMaxIndex() {
      return Math.max(0, slides.length - getVisibleSlidesCount());
    }

    function createDots() {
      if (!carouselDotsContainer) return;
      carouselDotsContainer.innerHTML = '';
      const maxIdx = getMaxIndex();
      
      if (maxIdx <= 0) return;

      for (let i = 0; i <= maxIdx; i++) {
        const dot = document.createElement('div');
        dot.classList.add('carousel-dot');
        if (i === currentIndex) dot.classList.add('active');
        dot.addEventListener('click', () => {
          currentIndex = i;
          updateCarousel();
        });
        carouselDotsContainer.appendChild(dot);
      }
    }

    function updateCarousel() {
      const maxIdx = getMaxIndex();
      if (currentIndex > maxIdx) currentIndex = maxIdx;
      if (currentIndex < 0) currentIndex = 0;

      const slideWidth = slides[0].getBoundingClientRect().width;
      const gap = 24;
      const moveAmount = (slideWidth + gap) * currentIndex;
      
      carouselTrack.style.transform = `translateX(-${moveAmount}px)`;

      if (carouselDotsContainer) {
        const dots = Array.from(carouselDotsContainer.children);
        dots.forEach((dot, idx) => {
          dot.classList.toggle('active', idx === currentIndex);
        });
      }
    }

    if (carouselNext) {
      carouselNext.addEventListener('click', () => {
        const maxIdx = getMaxIndex();
        if (currentIndex < maxIdx) {
          currentIndex++;
        } else {
          currentIndex = 0;
        }
        updateCarousel();
      });
    }

    if (carouselPrev) {
      carouselPrev.addEventListener('click', () => {
        if (currentIndex > 0) {
          currentIndex--;
        } else {
          currentIndex = getMaxIndex();
        }
        updateCarousel();
      });
    }

    // Auto Play
    let autoPlayTimer = setInterval(() => {
      const maxIdx = getMaxIndex();
      if (maxIdx > 0) {
        currentIndex = (currentIndex < maxIdx) ? currentIndex + 1 : 0;
        updateCarousel();
      }
    }, 5000);

    const wrapper = carouselTrack.closest('.carousel-wrapper');
    if (wrapper) {
      wrapper.addEventListener('mouseenter', () => clearInterval(autoPlayTimer));
      wrapper.addEventListener('mouseleave', () => {
        autoPlayTimer = setInterval(() => {
          const maxIdx = getMaxIndex();
          if (maxIdx > 0) {
            currentIndex = (currentIndex < maxIdx) ? currentIndex + 1 : 0;
            updateCarousel();
          }
        }, 5000);
      });
    }

    window.addEventListener('resize', () => {
      createDots();
      updateCarousel();
    });

    createDots();
    updateCarousel();
  }

  // Initialize Both Carousels Independently
  setupCarousel('tiktok-carousel-track', 'tiktok-prev', 'tiktok-next', 'tiktok-dots');
  setupCarousel('fanpage-carousel-track', 'fanpage-prev', 'fanpage-next', 'fanpage-dots');

  // 5. MOBILE MENU TOGGLE
  const mobileToggle = document.getElementById('mobile-toggle');
  const navLinksContainer = document.querySelector('.nav-links');

  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      const isVisible = navLinksContainer.style.display === 'flex';
      navLinksContainer.style.display = isVisible ? 'none' : 'flex';
      if (!isVisible) {
        navLinksContainer.style.flexDirection = 'column';
        navLinksContainer.style.position = 'absolute';
        navLinksContainer.style.top = '76px';
        navLinksContainer.style.left = '0';
        navLinksContainer.style.right = '0';
        navLinksContainer.style.background = 'rgba(255, 255, 255, 0.98)';
        navLinksContainer.style.padding = '1.5rem';
        navLinksContainer.style.boxShadow = '0 10px 20px rgba(0,0,0,0.1)';
      }
    });
  }

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 768 && navLinksContainer) {
        navLinksContainer.style.display = 'none';
      }
    });
  });

  // 6. LIGHTBOX MODAL FOR PREVIEWING IMAGES
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');

  document.addEventListener('click', (e) => {
    const previewEl = e.target.closest('.preview-image');
    if (previewEl) {
      const imgSrc = previewEl.getAttribute('data-img') || previewEl.querySelector('img').src;
      if (lightboxImg && lightboxModal) {
        lightboxImg.src = imgSrc;
        lightboxModal.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    }
  });

  function closeLightbox() {
    if (lightboxModal) {
      lightboxModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) {
        closeLightbox();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
    }
  });

  // 7. STAT COUNTER ANIMATION
  const statElements = document.querySelectorAll('.hero-stat-num');
  let animated = false;

  function animateCounters() {
    const heroSection = document.getElementById('hero');
    if (!heroSection) return;
    const sectionPos = heroSection.getBoundingClientRect().top;
    const screenPos = window.innerHeight;

    if (sectionPos < screenPos && !animated) {
      animated = true;
      statElements.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-target'));
        const textContent = stat.innerText;
        const hasPlus = textContent.includes('+');
        const hasK = textContent.toLowerCase().includes('k');
        const hasRange = textContent.includes('–') || textContent.includes('-');
        
        if (hasRange) return;

        let count = 0;
        const speed = Math.ceil(target / 45);

        const updateCount = () => {
          count += speed;
          if (count < target) {
            stat.innerText = count + (hasK ? 'k' : '') + (hasPlus ? '+' : '');
            setTimeout(updateCount, 25);
          } else {
            stat.innerText = target + (hasK ? 'k' : '') + (hasPlus ? '+' : '');
          }
        };
        updateCount();
      });
    }
  }

  window.addEventListener('scroll', animateCounters);
  animateCounters();

  // 8. TOAST NOTIFICATION UTILITY
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');

  function showToast(msg) {
    if (!toast || !toastMessage) return;
    toastMessage.innerText = msg;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 4000);
  }

  // 9. COPY PHONE NUMBER WITH TOAST
  const copyPhone = document.getElementById('copy-phone');
  if (copyPhone) {
    copyPhone.addEventListener('click', (e) => {
      e.preventDefault();
      const phoneNum = '0327446580';
      navigator.clipboard.writeText(phoneNum).then(() => {
        showToast(`Đã sao chép SĐT/Zalo: ${phoneNum} vào bộ nhớ tạm!`);
      }).catch(() => {
        showToast(`SĐT Liên Hệ: ${phoneNum}`);
      });
    });
  }

  // 10. HERO PORTRAIT CARD INTERACTIVE 3D TILT ON MOUSEMOVE
  const portraitCard = document.getElementById('portrait-card');
  if (portraitCard) {
    portraitCard.addEventListener('mousemove', (e) => {
      const rect = portraitCard.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      const tiltX = (y / (rect.height / 2)) * -10;
      const tiltY = (x / (rect.width / 2)) * 10;
      portraitCard.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.02)`;
    });

    portraitCard.addEventListener('mouseleave', () => {
      portraitCard.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
    });
  }

});
