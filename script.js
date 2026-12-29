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

// --- GALLERY CODE (Only runs on pages with the gallery) ---
const galleryImg = document.getElementById("gallery-img");
const nextBtn = document.getElementById("next-btn");

if (galleryImg && nextBtn) {
  const images = [
    "works/homes/screeningimage1.jpg",
    "works/homes/screeningimage2.jpg"
  ];

  let currentIndex = 0;

  function showNextImage() {
    currentIndex = (currentIndex + 1) % images.length;
    galleryImg.src = images[currentIndex];
  }

  // Automatically change image every 3 seconds (3000ms)
  let slideInterval = setInterval(showNextImage, 3000);

  // Optional: Keep the manual click button working and reset the timer on click
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      showNextImage();
      clearInterval(slideInterval);
      slideInterval = setInterval(showNextImage, 3000);
    });
  }
}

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