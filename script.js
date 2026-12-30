// --- OVERLAY CODE (Only runs on the main page) ---
const overlay = document.getElementById('page-overlay');
const frame = document.getElementById('overlay-frame');
const closeBtn = document.getElementById('close-overlay');

if (overlay && frame && closeBtn) {
  function closeOverlay() {
    overlay.style.display = 'none';
    frame.src = '';
  }

  document.querySelectorAll('.popup-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      frame.src = link.href;
      overlay.style.display = 'block';
    });
  });

  closeBtn.addEventListener('click', (e) => {
    e.preventDefault();
    closeOverlay();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.style.display === 'block') {
      closeOverlay();
    }
  });
}

// --- MULTIPLE GALLERIES CODE ---
const galleries = document.querySelectorAll(".gallery-box");

galleries.forEach((gallery) => {
  // Find the image and button specifically INSIDE this gallery container
  const galleryImg = gallery.querySelector(".gallery-img");
  const nextBtn = gallery.querySelector(".next-btn");

  if (galleryImg && nextBtn && galleryImg.dataset.images) {
    const images = galleryImg.dataset.images.split(",").map(item => item.trim());
    let currentIndex = 0;

    function showNextImage() {
      currentIndex = (currentIndex + 1) % images.length;
      galleryImg.src = images[currentIndex];
    }

    // Independent timer for this specific gallery
    let slideInterval = setInterval(showNextImage, 3000);

    // Independent click handler for this specific gallery
    nextBtn.addEventListener("click", () => {
      showNextImage();
      clearInterval(slideInterval);
      slideInterval = setInterval(showNextImage, 3000);
    });
  }
});

// --- WELCOME NOTICE POPUP (Only runs on the main page) ---
const welcomeNotice = document.getElementById('noticePopup');
const welcomeCloseBtn = document.getElementById('closePopup');

if (welcomeNotice && welcomeCloseBtn) {
  if (!sessionStorage.getItem('noticeShown')) {
    welcomeNotice.showModal();
    sessionStorage.setItem('noticeShown', 'true');
  }

  welcomeCloseBtn.addEventListener('click', () => {
    welcomeNotice.close();
  });

  welcomeNotice.addEventListener('click', (e) => {
    if (e.target === welcomeNotice) {
      welcomeNotice.close();
    }
  });
}