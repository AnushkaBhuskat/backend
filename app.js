/* ==========================================================================
   Slide Deck Engine - Interactive Logic & Event Handlers
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // DOM Element References
  const slidesWrapper = document.getElementById('slidesWrapper');
  const slides = document.querySelectorAll('.slide');
  const totalSlides = slides.length;
  
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const currentSlideNumEl = document.getElementById('currentSlideNum');
  const totalSlidesNumEl = document.getElementById('totalSlidesNum');
  const progressBar = document.getElementById('progressBar');
  
  const btnOverview = document.getElementById('btnOverview');
  const btnFullscreen = document.getElementById('btnFullscreen');
  const btnTheme = document.getElementById('btnTheme');
  const themeBtnText = document.getElementById('themeBtnText');
  const overviewModal = document.getElementById('overviewModal');
  const modalGrid = document.getElementById('modalGrid');

  let currentSlideIndex = 0;

  // Initialize Counter UI
  totalSlidesNumEl.textContent = totalSlides;

  // Core Slide Transition Function
  function goToSlide(index) {
    if (index < 0) index = 0;
    if (index >= totalSlides) index = totalSlides - 1;

    currentSlideIndex = index;

    // Shift wrapper horizontally
    slidesWrapper.style.transform = `translateX(-${currentSlideIndex * 100}vw)`;

    // Update active class on slide sections
    slides.forEach((slide, i) => {
      if (i === currentSlideIndex) {
        slide.classList.add('active');
      } else {
        slide.classList.remove('active');
      }
    });

    // Update indicator & progress bar
    currentSlideNumEl.textContent = currentSlideIndex + 1;
    const progressPercent = ((currentSlideIndex + 1) / totalSlides) * 100;
    progressBar.style.width = `${progressPercent}%`;

    // Disable/Enable Nav Buttons
    prevBtn.disabled = currentSlideIndex === 0;
    nextBtn.disabled = currentSlideIndex === totalSlides - 1;
  }

  // Event Listeners for Nav Buttons
  prevBtn.addEventListener('click', () => goToSlide(currentSlideIndex - 1));
  nextBtn.addEventListener('click', () => goToSlide(currentSlideIndex + 1));

  // Theme / Brightness Toggle Function
  btnTheme.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    themeBtnText.textContent = isLight ? 'Dark Mode' : 'Brightness';
  });

  // Overview Modal Toggle & Generator
  function populateOverviewModal() {
    modalGrid.innerHTML = '';
    slides.forEach((slide, index) => {
      const titleEl = slide.querySelector('.slide-title');
      const titleText = titleEl ? titleEl.textContent.trim().replace(/\s+/g, ' ') : `Slide ${index + 1}`;

      const thumb = document.createElement('div');
      thumb.className = `slide-thumb ${index === currentSlideIndex ? 'active' : ''}`;
      thumb.innerHTML = `
        <div class="slide-thumb-num">SLIDE ${index + 1}</div>
        <div class="slide-thumb-title">${titleText}</div>
      `;
      thumb.addEventListener('click', () => {
        goToSlide(index);
        toggleOverviewModal(false);
      });
      modalGrid.appendChild(thumb);
    });
  }

  function toggleOverviewModal(forceState) {
    const isActive = overviewModal.classList.contains('active');
    const newState = forceState !== undefined ? forceState : !isActive;

    if (newState) {
      populateOverviewModal();
      overviewModal.classList.add('active');
      btnOverview.classList.add('active');
    } else {
      overviewModal.classList.remove('active');
      btnOverview.classList.remove('active');
    }
  }

  btnOverview.addEventListener('click', () => toggleOverviewModal());
  window.toggleOverviewModal = toggleOverviewModal; // Global trigger for modal close button

  // Fullscreen Toggle
  btnFullscreen.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Fullscreen request failed: ${err.message}`);
      });
      btnFullscreen.classList.add('active');
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        btnFullscreen.classList.remove('active');
      }
    }
  });

  // Keyboard Shortcuts Handler
  document.addEventListener('keydown', (e) => {
    // Disable shortcuts if user is typing inside textarea or input
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      return;
    }

    switch (e.key) {
      case 'ArrowRight':
      case 'Space':
      case 'PageDown':
        e.preventDefault();
        goToSlide(currentSlideIndex + 1);
        break;
      case 'ArrowLeft':
      case 'PageUp':
        e.preventDefault();
        goToSlide(currentSlideIndex - 1);
        break;
      case 'Home':
        e.preventDefault();
        goToSlide(0);
        break;
      case 'End':
        e.preventDefault();
        goToSlide(totalSlides - 1);
        break;
      case 'g':
      case 'G':
        e.preventDefault();
        toggleOverviewModal();
        break;
      case 'f':
      case 'F':
        e.preventDefault();
        btnFullscreen.click();
        break;
      case 'Escape':
        toggleOverviewModal(false);
        break;
    }
  });

  // Touch Swipe Gesture Support
  let touchStartX = 0;
  let touchEndX = 0;

  document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, false);

  document.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, false);

  function handleSwipe() {
    const swipeThreshold = 50;
    if (touchEndX < touchStartX - swipeThreshold) {
      // Swiped Left -> Next Slide
      goToSlide(currentSlideIndex + 1);
    }
    if (touchEndX > touchStartX + swipeThreshold) {
      // Swiped Right -> Previous Slide
      goToSlide(currentSlideIndex - 1);
    }
  }

  // Initial setup
  goToSlide(0);
});

/* ==========================================================================
   Code Copying Helper
   ========================================================================== */
function copyCode(btnElement) {
  const codeBlock = btnElement.closest('.code-window').querySelector('code');
  if (!codeBlock) return;

  const textToCopy = codeBlock.innerText;
  navigator.clipboard.writeText(textToCopy).then(() => {
    const originalText = btnElement.textContent;
    btnElement.textContent = 'Copied! ✓';
    btnElement.style.color = '#10b981';
    setTimeout(() => {
      btnElement.textContent = originalText;
      btnElement.style.color = '';
    }, 2000);
  });
}

/* ==========================================================================
   Interactive API Payload Tester Simulation (Slide 9)
   ========================================================================== */
function runApiSimulation() {
  const jsonInput = document.getElementById('jsonInput');
  const jsonOutput = document.getElementById('jsonOutput');
  const responseStatus = document.getElementById('responseStatus');

  if (!jsonInput || !jsonOutput || !responseStatus) return;

  try {
    const parsedData = JSON.parse(jsonInput.value);

    // Validate fields according to Pydantic rules
    if (!parsedData.name || typeof parsedData.name !== 'string') {
      throw new Error("Validation Error: Field 'name' must be a valid string.");
    }
    if (typeof parsedData.price !== 'number' || parsedData.price <= 0) {
      throw new Error("Validation Error: Field 'price' must be a number greater than 0.");
    }

    // Success HTTP 200 Response
    responseStatus.className = 'badge-pill badge-fastapi';
    responseStatus.textContent = 'HTTP 200 OK';

    const responsePayload = {
      status_code: 200,
      detail: "Item created successfully via Pydantic model.",
      data: parsedData,
      timestamp: new Date().toISOString()
    };

    jsonOutput.textContent = JSON.stringify(responsePayload, null, 2);
    jsonOutput.style.color = 'var(--accent-emerald)';

  } catch (err) {
    // Error HTTP 422 Response
    responseStatus.className = 'badge-pill';
    responseStatus.style.background = 'rgba(244, 63, 94, 0.2)';
    responseStatus.style.color = 'var(--accent-rose)';
    responseStatus.style.border = '1px solid rgba(244, 63, 94, 0.4)';
    responseStatus.textContent = 'HTTP 422 Unprocessable Entity';

    const errorPayload = {
      status_code: 422,
      error_type: "PydanticValidationError",
      message: err.message,
      detail: [
        {
          loc: ["body", "price"],
          msg: "ensure this value is greater than 0 or valid type",
          type: "value_error.number.not_gt"
        }
      ]
    };

    jsonOutput.textContent = JSON.stringify(errorPayload, null, 2);
    jsonOutput.style.color = 'var(--accent-rose)';
  }
}

function loadInvalidSample() {
  const jsonInput = document.getElementById('jsonInput');
  if (jsonInput) {
    jsonInput.value = `{\n  "name": "Invalid Product",\n  "price": -50.00,\n  "in_stock": "not_a_boolean"\n}`;
    runApiSimulation();
  }
}
