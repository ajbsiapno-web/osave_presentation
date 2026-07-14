/* ==========================================================================
   JavaScript Presentation Engine for ROOCH Holding
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  
  // DOM Element Selectors
  const slidesContainer = document.getElementById('slidesContainer');
  let slides = document.querySelectorAll('.slide');
  const sidebar = document.getElementById('sidebar');
  const menuToggleBtn = document.getElementById('menuToggleBtn');
  const closeSidebarBtn = document.getElementById('closeSidebarBtn');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const progressDotsContainer = document.getElementById('progressDots');
  const progressLineBar = document.getElementById('progressLineBar');
  const sectionIndicator = document.getElementById('sectionIndicator');
  let navItems = document.querySelectorAll('.nav-item');
  const navLinksContainer = document.querySelector('.nav-links');
  if (navLinksContainer && window.PresentationConfig) {
    navLinksContainer.innerHTML = '';
    window.PresentationConfig.slides.forEach((slide, index) => {
      const li = document.createElement('li');
      li.className = index === 0 ? 'nav-item active' : 'nav-item';
      li.setAttribute('data-slide', index);
      li.innerHTML = `<span class="nav-num">${(index + 1).toString().padStart(2, '0')}</span><span class="nav-text">${slide.title}</span>`;
      navLinksContainer.appendChild(li);
    });
    navItems = document.querySelectorAll('.nav-item');
  }
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  
  let isLightMode = localStorage.getItem('theme') !== 'dark';
  if (isLightMode) document.documentElement.setAttribute('data-theme', 'light');
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      isLightMode = !isLightMode;
      if (isLightMode) {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
      } else {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'dark');
      }
    });
  }
  
  let currentSlideIndex = 0;
  let isTitleSlideActive = true;
  let totalSlides = slides.length;

  // Slide names for section indicator heading mapping
  const slideSections = window.PresentationConfig ? window.PresentationConfig.slides.map(s => s.section) : [];

  /* ==========================================================================
     Navigation Engine
     ========================================================================== */

  // Initialize Progress Dots
  function initProgressDots() {
    progressDotsContainer.innerHTML = '';
    for (let i = 0; i < totalSlides; i++) {
      const dot = document.createElement('div');
      dot.classList.add('dot');
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => goToSlide(i));
      progressDotsContainer.appendChild(dot);
    }
  }

  // Core Slide Transition Function
  function goToSlide(index) {
    if (index < 0 || index >= totalSlides) return;
    
    currentSlideIndex = index;
    isTitleSlideActive = (index === 0);
    
    // Slide container translateX offset translation
    slidesContainer.style.transform = `translateX(-${currentSlideIndex * 100}%)`;
    
    // Update Slide active classes (for animations trigger & video play/pause control)
    slides.forEach((slide, idx) => {
      const videos = slide.querySelectorAll('video');
      if (idx === currentSlideIndex) {
        slide.classList.add('active');
        videos.forEach(v => {
          v.play().catch(err => console.log('Video autoplay deferred:', err));
        });
      } else {
        slide.classList.remove('active');
        videos.forEach(v => {
          v.pause();
        });
      }
    });

    // Update Progress Line indicator (from 0 to 100%)
    const progressPercent = (currentSlideIndex / (totalSlides - 1)) * 100;
    progressLineBar.style.width = `${progressPercent}%`;

    // Update Section Indicator Text
    sectionIndicator.textContent = slideSections[currentSlideIndex] || "ROOCH HOLDING INC.";

    // Update Footer Buttons disabled state
    prevBtn.disabled = currentSlideIndex === 0;
    nextBtn.disabled = currentSlideIndex === totalSlides - 1;

    // Update Progress Dots active state
    const dots = document.querySelectorAll('.dot');
    dots.forEach((dot, idx) => {
      if (idx === currentSlideIndex) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });

    // Update Sidebar Item Active state
    navItems.forEach((item, idx) => {
      if (idx === currentSlideIndex) {
        item.classList.add('active');
        // Scroll sidebar navigation item into view smoothly if overflowed
        item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else {
        item.classList.remove('active');
      }
    });

    // Trigger Slide-Specific Features (like counting animation)
    triggerSlideScripts(currentSlideIndex);
  }

  // Button Click Listeners
  prevBtn.addEventListener('click', () => {
    goToSlide(currentSlideIndex - 1);
  });

  nextBtn.addEventListener('click', () => {
    goToSlide(currentSlideIndex + 1);
  });

  // Sidebar link clicks
  navItems.forEach((item) => {
    item.addEventListener('click', () => {
      const slideIndex = parseInt(item.getAttribute('data-slide'), 10);
      goToSlide(slideIndex);
      // On mobile screens, collapse sidebar after selection
      if (window.innerWidth <= 768) {
        sidebar.classList.add('hidden');
        window.dispatchEvent(new Event('resize'));
      }
    });
  });

  /* ==========================================================================
     Keyboard & Accessibility Controls
     ========================================================================== */

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter' || e.key === 'PageDown') {
      // Space/Enter/PageDown advances slide, check first that user is not focusing form elements
      if (document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        goToSlide(currentSlideIndex + 1);
      }
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp' || e.key === 'Backspace') {
      if (document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        goToSlide(currentSlideIndex - 1);
      }
    }
  });

  /* ==========================================================================
     Touch Navigation Swipe Support (Mobile UI)
     ========================================================================== */

  let touchStartX = 0;
  let touchEndX = 0;

  slidesContainer.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  slidesContainer.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, { passive: true });

  function handleSwipe() {
    const swipeThreshold = 50; // Min px swipe distance
    if (touchStartX - touchEndX > swipeThreshold) {
      // Swipe left -> Next Slide
      goToSlide(currentSlideIndex + 1);
    } else if (touchEndX - touchStartX > swipeThreshold) {
      // Swipe right -> Prev Slide
      goToSlide(currentSlideIndex - 1);
    }
  }

  /* ==========================================================================
     Sidebar Responsive Toggling
     ========================================================================== */

  menuToggleBtn.addEventListener('click', () => {
    sidebar.classList.toggle('hidden');
    window.dispatchEvent(new Event('resize'));
  });

  closeSidebarBtn.addEventListener('click', () => {
    sidebar.classList.add('hidden');
    window.dispatchEvent(new Event('resize'));
  });

  // Listen to sidebar transition end to ensure final layout recalculations
  sidebar.addEventListener('transitionend', (e) => {
    if (e.propertyName === 'margin-left' || e.propertyName === 'width') {
      window.dispatchEvent(new Event('resize'));
    }
  });

  // Hide sidebar by default on mobile, show on desktop
  function checkWidth() {
    if (window.innerWidth <= 768) {
      sidebar.classList.add('hidden');
    } else {
      sidebar.classList.remove('hidden');
    }
  }

  window.addEventListener('resize', checkWidth);

  /* ==========================================================================
     Gallery Tabs Handler (Hanvins Construction Projects)
     ========================================================================== */

  /* ==========================================================================
     Slide 2 Corporate Structure Hover Synergy
     ========================================================================== */
  const corporateData = {
    rooch: {
      title: "Group Oversight",
      subtitle: "Strategic Direction & Core Governance",
      desc: "ROOCH Holding Inc. serves as the foundational parent entity, providing strategic corporate governance, key capital allocation, and group-wide operational synergy.",
      bullets: [
        { icon: "🛡️", title: "Strategic Capitalization", text: "Empowering fast-growing subsidiaries with the robust financial resources and scaling pathways to dominate local markets." },
        { icon: "📈", title: "Diversified Synergy", text: "Balancing operational risk and compound growth across civil construction, retail FMCG logistics, and enterprise software suites." }
      ]
    },
    hanvins: {
      title: "Hanvins Construction",
      subtitle: "Civil Infrastructure & Public Works",
      desc: "Delivering robust infrastructure, public highway connections, commercial plazas, and municipal development designs across regions.",
      bullets: [
        { icon: "🏗️", title: "Large-Scale Portfolio", text: "₱250M+ active project pipeline encompassing private commercial builds and municipal civil works." },
        { icon: "💰", title: "Banking Partner Funding Expansion", text: "Requesting ₱153M in capital upgrades for fleet expansion and batching plant acquisition." }
      ]
    },
    vertex: {
      title: "Vertex Technologies",
      subtitle: "Enterprise Software & Cloud Platforms",
      desc: "Creators of enterprise ERP software, eLGU digitization systems, Dealerover SaaS portals, and customized municipal database architectures.",
      bullets: [
        { icon: "💻", title: "eLGU Digitization", text: "Active across 50+ municipal portals, digitizing tax clearance, permit approvals, and public records." },
        { icon: "⚙️", title: "Dealerover SaaS", text: "Automating heavy machinery dealer operations, equipment leasing schedules, and parts inventories." }
      ]
    },

    men2solutions: {
      title: "MEN2 Solutions",
      subtitle: "Manpower Sourcing & Talent Acquisition",
      desc: "Specialized corporate staffing and labor supply provider, sourcing high-caliber professionals, skilled industrial workers, and operational personnel across group subsidiaries.",
      bullets: [
        { icon: "👥", title: "Strategic Staffing", text: "Managing group-wide staffing needs, recruitment drives, and human resource scaling pathways." },
        { icon: "🛠️", title: "Labor Allocation", text: "Providing immediate skilled labor support to construction (Hanvins) and logistics (MEN2) operations." }
      ]
    },

    men2dagupan: {
      title: "MEN2 Dagupan",
      subtitle: "North Luzon Logistics & Supply",
      desc: "Primary northern logistics hub, coordinating regional FMCG distribution pipelines and Mama Pina's food cargo dispatch.",
      bullets: [
        { icon: "🚛", title: "North Supply Authority", text: "₱45M+ annual volume, servicing major outlets across Region 1, 2, and CAR." },
        { icon: "📦", title: "Mama Pina's Synergy", text: "Direct distribution integration with Pangasinan noodle processing units." }
      ]
    },
    men2marikina: {
      title: "MEN2 Marikina",
      subtitle: "NCR & South Luzon Logistics",
      desc: "Southern distribution anchor, managing regional warehouse dispatch and automated retail replenishment.",
      bullets: [
        { icon: "🏭", title: "NCR Replenishment", text: "₱68M+ annual volume, servicing Metro Manila and Calabarzon retail networks." },
        { icon: "⚡", title: "Dealerover Sync", text: "Real-time middleware routing schedules trigger rapid deliveries." }
      ]
    },
    mamapina: {
      title: "Mama Pina's Food Brand",
      subtitle: "Traditional Recipes & Consumer Foods",
      desc: "Beloved traditional food brand celebrated for local recipes, high-quality noodle products, and high customer retention. Directly integrated with MEN2 logistics.",
      bullets: [
        { icon: "🍜", title: "Consumer Favorite", text: "Famous for traditional quality noodles, generating high customer loyalty and brand retention." },
        { icon: "🌾", title: "Integrated Distribution", text: "Directly synchronized with MEN2 logistics network to supply local supermarkets and O!Save discount stores." }
      ]
    },

    jcbs: {
      title: "JCBS / MEN2 Industrial",
      subtitle: "Industrial Business & Engineering",
      desc: "Specialized service division focused on industrial plant services, boiler/extruder operations, heavy machinery uptime, and key partnerships to scale manufacturing infrastructure.",
      bullets: [
        { icon: "🏗️", title: "Industrial Services", text: "Uptime management for boilers, extruders, and facility manufacturing lines." },
        { icon: "⚓", title: "Logistics Partnerships", text: "Successfully integrated fuel logistics and compliance with Sea Oil Philippines Inc." }
      ]
    }
  };
  const flowCards = document.querySelectorAll('.interactive-flow-card');
  const companyModal = document.getElementById('companyDetailsModal');
  const closeCompanyModalBtn = document.getElementById('closeCompanyModal');

  // PDF Viewer Modal elements
  const pdfViewerModal = document.getElementById('pdfViewerModal');
  const pdfViewerContent = pdfViewerModal ? pdfViewerModal.querySelector('.glass-card') : null;
  const pdfViewerIframe = document.getElementById('pdfViewerIframe');
  const pdfViewerTitle = document.getElementById('pdfViewerTitle');
  const closePdfModalBtn = document.getElementById('closePdfModal');

  if (flowCards && companyModal && closeCompanyModalBtn) {
    const modalContent = companyModal.querySelector('.modal-content-box');
    const subtitleEl = document.getElementById('modalCompanySubtitle');
    const titleEl = document.getElementById('modalCompanyTitle');
    const descEl = document.getElementById('modalCompanyDesc');
    const bulletsEl = document.getElementById('modalCompanyBullets');
    const papersContainer = document.getElementById('modalCompanyPapersContainer');
    const papersNoteEl = document.getElementById('modalCompanyPapersNote');
    const papersListEl = document.getElementById('modalCompanyPapersList');

    function openCompanyModal(companyKey) {
      const data = corporateData[companyKey];
      if (!data) return;

      // Populate textual information
      subtitleEl.textContent = data.subtitle || "ROOCH HOLDING INC.";
      titleEl.textContent = data.title;
      descEl.textContent = data.desc;

      // Generate bullets list
      let bulletsHtml = '';
      data.bullets.forEach(b => {
        bulletsHtml += `
          <div style="display: flex; gap: 12px; align-items: flex-start;">
            <div style="font-size: 20px; width: 36px; height: 36px; border-radius: 8px; background: rgba(56,189,248,0.1); border: 1px solid rgba(56,189,248,0.2); display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: #38bdf8;">${b.icon}</div>
            <div>
              <strong style="font-size: 13px; color: white; display: block; margin-bottom: 1px;">${b.title}</strong>
              <p style="margin: 0; font-size: 11.5px; color: var(--text-muted); line-height: 1.35;">${b.text}</p>
            </div>
          </div>
        `;
      });
      bulletsEl.innerHTML = bulletsHtml;

      // Determine papers list based on company key
      let papers = [];
      let papersNote = '';
      if (companyKey === 'rooch') {
        papers = [
          { name: "Articles of Incorporation", path: "Presentation_Assets/Company Papers/ROOCH/Rooch-Artices-of-Incorporation.pdf" },
          { name: "By-Laws", path: "Presentation_Assets/Company Papers/ROOCH/Rooch-ByLaws.pdf" },
          { name: "Certificate of Authentication", path: "Presentation_Assets/Company Papers/ROOCH/Rooch-Certificate-of-Authentication.pdf" },
          { name: "Certificate of Incorporation", path: "Presentation_Assets/Company Papers/ROOCH/Rooch-Certificate-of-Incorporation.pdf" }
        ];
      } else if (companyKey === 'vertex') {
        papers = [
          { name: "Vertex Technologies Permits", path: "Presentation_Assets/Company Papers/Vertex Technologies Corporation PERMITS.pdf" }
        ];
      } else if (companyKey === 'hanvins') {
        papers = [
          { name: "Hanvins Construction Permits", path: "Presentation_Assets/Company Papers/Hanvins Construction PERMITS.pdf" }
        ];
      } else if (companyKey === 'jcbs') {
        papers = [
          { name: "JCBS Permits", path: "Presentation_Assets/Company Papers/JCBS PERMITS.pdf" }
        ];
      } else if (['men2dagupan', 'men2marikina'].includes(companyKey)) {
        papers = [
          { name: "Business Permit 2026", path: "Presentation_Assets/Company Papers/MEN2/BUSINESS PERMIT 2026.pdf" },
          { name: "Amended Articles of Incorporation", path: "Presentation_Assets/Company Papers/MEN2/MEN2 CORP AMENDED ARTICLES OF INCORPORATION (JUNE 29, 2021).pdf" },
          { name: "Certificate of Incorporation (2022)", path: "Presentation_Assets/Company Papers/MEN2/MEN2 CORP CERTIFICATE OF INCORPORATION (SEPTEMBER 5, 2022).pdf" },
          { name: "Certificate of Incorporation", path: "Presentation_Assets/Company Papers/MEN2/MEN2 CORP CERTIFICATE OF INCORPORATION.pdf" },
          { name: "Updated COR", path: "Presentation_Assets/Company Papers/MEN2/MEN2 CORP UPDATED COR.pdf" },
          { name: "SEC CTC Certificate", path: "Presentation_Assets/Company Papers/MEN2/SEC (CERTIFICATE OF INCORPORATION) CERTIFIED TRUE COPY.pdf" },
          { name: "SEC CTC", path: "Presentation_Assets/Company Papers/MEN2/SEC- CERTIFIED TRUE COPY.pdf" },
          { name: "Marketing & Distribution Permits", path: "Presentation_Assets/Company Papers/Men2 Marketing & Distribution Corporation PERMITS.pdf" }
        ];
      }

      papersNoteEl.textContent = papersNote;
      papersNoteEl.style.display = papersNote ? 'block' : 'none';

      if (papers.length > 0) {
        let papersListHtml = '';
        papers.forEach(p => {
          papersListHtml += `
            <div class="view-pdf-btn" data-pdf="${p.path}" data-name="${p.name}" style="display: flex; align-items: center; gap: 8px; font-size: 11px; color: #38bdf8; cursor: pointer; padding: 4.5px 7px; border-radius: 4px; background: rgba(56,189,248,0.04); border: 1px solid rgba(56,189,248,0.1); transition: all 0.2s ease; width: 100%; box-sizing: border-box;" onmouseover="this.style.background='rgba(56,189,248,0.09)'; this.style.borderColor='rgba(56,189,248,0.25)';" onmouseout="this.style.background='rgba(56,189,248,0.04)'; this.style.borderColor='rgba(56,189,248,0.1)';">
              <span style="font-size: 12px; line-height: 1;">📄</span>
              <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex-grow: 1; text-align: left;">${p.name}</span>
            </div>
          `;
        });
        papersListEl.innerHTML = papersListHtml;
        papersContainer.style.display = 'flex';
      } else {
        papersListEl.innerHTML = `
          <div style="display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 11px; color: var(--text-muted); padding: 8px; border-radius: 4px; background: rgba(255,255,255,0.015); border: 1px dashed rgba(255,255,255,0.08); width: 100%; box-sizing: border-box; font-style: italic;">
            <span>📁</span>
            <span>No documents on file yet (N/A)</span>
          </div>
        `;
        papersContainer.style.display = 'flex';
      }

      // Open animations
      companyModal.style.display = 'flex';
      // Force layout reflow
      void companyModal.offsetWidth;
      companyModal.style.opacity = '1';
      if (modalContent) {
        modalContent.style.transform = 'scale(1) translateY(0)';
      }
    }

    function closeCompanyDetailsModal() {
      companyModal.style.opacity = '0';
      if (modalContent) {
        modalContent.style.transform = 'scale(0.9) translateY(20px)';
      }
      setTimeout(() => {
        companyModal.style.display = 'none';
      }, 300);
    }

    flowCards.forEach(card => {
      card.addEventListener('click', (e) => {
        e.stopPropagation();
        const companyKey = card.getAttribute('data-company');
        openCompanyModal(companyKey);
      });
    });

    closeCompanyModalBtn.addEventListener('click', closeCompanyDetailsModal);

    // Backdrop click close
    companyModal.addEventListener('click', (e) => {
      if (e.target === companyModal) {
        closeCompanyDetailsModal();
      }
    });

    // PDF Viewer functions
    function openPdfViewer(path, name) {
      if (!pdfViewerModal || !pdfViewerIframe) return;
      pdfViewerTitle.textContent = name;
      pdfViewerIframe.src = path;
      
      const fallback = document.getElementById('pdfFallbackLink');
      if (fallback) fallback.href = path;

      pdfViewerModal.style.display = 'flex';
      void pdfViewerModal.offsetWidth;
      pdfViewerModal.style.opacity = '1';
      if (pdfViewerContent) {
        pdfViewerContent.style.transform = 'scale(1)';
      }
    }

    function closePdfViewer() {
      if (!pdfViewerModal || !pdfViewerIframe) return;
      pdfViewerModal.style.opacity = '0';
      if (pdfViewerContent) {
        pdfViewerContent.style.transform = 'scale(0.95)';
      }
      setTimeout(() => {
        pdfViewerModal.style.display = 'none';
        pdfViewerIframe.src = ''; // Clear src to stop parsing in background
      }, 300);
    }

    if (closePdfModalBtn) {
      closePdfModalBtn.addEventListener('click', closePdfViewer);
    }

    if (pdfViewerModal) {
      pdfViewerModal.addEventListener('click', (e) => {
        if (e.target === pdfViewerModal) {
          closePdfViewer();
        }
      });
    }

    // Global Event Delegation for any view-pdf-btn click
    document.addEventListener('click', (e) => {
      const pdfBtn = e.target.closest('.view-pdf-btn');
      if (pdfBtn) {
        e.preventDefault();
        e.stopPropagation();
        const pdfPath = pdfBtn.getAttribute('data-pdf');
        const pdfName = pdfBtn.getAttribute('data-name');
        openPdfViewer(pdfPath, pdfName);
      }
    });
  }

  /* ==========================================================================
     Slide Specific Animation Triggers
     ========================================================================== */

  function triggerSlideScripts(slideIndex) {
    // Slide 5: Group Savings & Sales (Index 4)
    if (window.PresentationConfig.slides[slideIndex].file.includes("slide_05_savings")) {
      animateCounter('solarSavings', 267800, 'Php ', '');
      animateCounter('evSavings', 737365, 'Php ', '');
      animateCounter('totalSales', 120, 'Php ', 'M');
      
      // Trigger bar chart entry animations
      const bars = document.querySelectorAll('.bar');
      bars.forEach((bar) => {
        const heightVal = bar.style.height;
        bar.style.height = '0px';
        setTimeout(() => {
          bar.style.height = heightVal;
        }, 100);
      });
    }
    
    // Slide 6: O!Save Capital Request (Index 5)
    if (window.PresentationConfig.slides[slideIndex].file.includes("slide_06_capital")) {
      animateCounter('totalRequestVal', 215000000, 'Php ', '');
    }

    // Slide 10: O!Save Demand Impact (Index 9)
    if (window.PresentationConfig.slides[slideIndex].file.includes("slide_09_demand")) {
      const dbars = document.querySelectorAll('.d-bar');
      dbars.forEach((bar) => {
        const heightVal = bar.getAttribute('data-height');
        bar.style.height = '0%';
        setTimeout(() => {
          bar.style.height = heightVal;
        }, 100);
      });
    }
  }

  // Number Counter Animation Helper
  function animateCounter(elementId, targetValue, prefix = '', suffix = '') {
    const el = document.getElementById(elementId);
    if (!el) return;

    let start = 0;
    const duration = 1200; // ms
    const startTime = performance.now();

    function updateNumber(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing out cubic
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.floor(start + (targetValue - start) * easeProgress);

      // Formatting currency comma separating
      if (suffix === 'M') {
        el.textContent = `${prefix}${currentValue}${suffix}`;
      } else {
        el.textContent = `${prefix}${currentValue.toLocaleString()}${suffix}`;
      }

      if (progress < 1) {
        requestAnimationFrame(updateNumber);
      }
    }

    requestAnimationFrame(updateNumber);
  }

  // Lightbox Modal Logic
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const closeLightbox = document.getElementById('closeLightbox');

  if (lightbox && lightboxImg && lightboxCaption && closeLightbox) {
    document.addEventListener('click', (e) => {
      const img = e.target.closest('.img-box img, .upgrade-thumb img, .chart-visualization img, .flex-center img');
      if (img) {
        lightbox.style.display = 'block';
        lightboxImg.src = img.src;
        lightboxCaption.textContent = img.alt || img.getAttribute('title') || 'Visual Asset';
      }
    });

    closeLightbox.addEventListener('click', () => {
      lightbox.style.display = 'none';
    });

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target === lightboxImg) {
        lightbox.style.display = 'none';
      }
    });
  }

  // Vertex Gallery Switcher Logic
  const vertexTabs = document.querySelectorAll('.vertex-tab');
  const galleryThumbsRow = document.getElementById('galleryThumbsRow');
  const galleryMainImg = document.getElementById('galleryMainImg');
  const galleryTitle = document.getElementById('galleryTitle');
  const vertexMetricText = document.getElementById('vertexMetricText');

  const vertexGalleryData = {
    erp: {
      metric: "VOS ERP: Active in 5 corporate subsidiaries. Handles over Php 250M of consolidated transactions annually.",
      images: [
        { src: "Presentation_Assets/Vertex/voss_erp_dashboard.png", title: "VOS ERP Suite - Administration Dashboard", desc: "VOS ERP serves as the enterprise core, providing automated ledgers, capex planning, real-time inventory matching, and payroll integration." },
        { src: "Presentation_Assets/Vertex/voss_erp_ledger.png", title: "VOS ERP Suite - General Ledger Module", desc: "Automated general ledger tracking and reporting, syncing accounts payable/receivable across holding operations." },
        { src: "Presentation_Assets/Vertex/voss_erp_inventory.png", title: "VOS ERP Suite - Stock & Inventory Ledger", desc: "Real-time multi-warehouse inventory management, handling SKU tracking and cross-branch stock transfers." }
      ]
    },
    dealer: {
      metric: "Dealerover Sync: Integrated with MEN2 distribution hubs. Over 1,200 active dealer subscribers synced.",
      images: [
        { src: "Presentation_Assets/Vertex/vosdealer_main_dashboard.jpg", title: "Dealerover - Main SCM Dashboard", desc: "Main portal for Supply Chain Management, coordinating branch replenishment orders and stock logistics." },
        { src: "Presentation_Assets/Vertex/vosdealer_crm_dashboard.jpg", title: "Dealerover - Customer CRM Portal", desc: "CRM interface for dealer registrations, distributor order tracking, and field client profiling." },
        { src: "Presentation_Assets/Vertex/vosdealer_scm_approval.jpg", title: "Dealerover - Purchase Order Approvals", desc: "Authorized approval workflow for procurement, stock transfers, and distributor billing." }
      ]
    },
    elgu: {
      metric: "eLGU Municipal Portals: Live in Mapandan, Pangasinan. Decreased business permit processing times by 75%.",
      images: [
        { src: "Presentation_Assets/Vertex/elgu_mapandan_portal.jpg", title: "eLGU - Municipal Portal Homepage", desc: "Citizen-facing portal for Bayan ng Mapandan, enabling online business permits, tax processing, and local clearances." },
        { src: "Presentation_Assets/Vertex/elgu_admin_view.jpg", title: "eLGU - Administration Point-of-View", desc: "Backoffice admin system for municipal assessors to review tax filings, business licenses, and civil registry requests." },
        { src: "Presentation_Assets/Vertex/LGU Digitalization/4bff27fa-338e-439f-a76b-ecbd690e404d.jpg", title: "eLGU - Digital Services List", desc: "List of active digital services available on the portal, including building zoning permits, clearances, and local licensing." }
      ]
    },
    sfa: {
      metric: "SFA Mobile: Deployed to 80+ field logistics agents. Automates booking, inventory audits, and daily cash collection reconciliation.",
      images: [
        { src: "Presentation_Assets/Vertex/sfa_booking_list.jpg", title: "SFA - Mobile Distributor Booking App", desc: "Mobile Sales Force Automation app used by field agents to log distributor orders and track dealer inventory in real-time." },
        { src: "Presentation_Assets/Vertex/sfa_site_sales_summary.jpg", title: "SFA - Site Sales Performance Summary", desc: "Mobile summary dashboard showing daily sales achievements, customer logs, and delivery booking statuses." },
        { src: "Presentation_Assets/Vertex/SFA Booking/Screenshot_20260328-102311.jpg", title: "SFA Mobile - Real-time Checkout", desc: "Real-time order checkout interface showing product list, quantity selections, and automated shipping schedules." }
      ]
    }
  };

  function loadVertexTab(tabKey) {
    const data = vertexGalleryData[tabKey];
    if (!data) return;

    // Update metric text
    if (vertexMetricText) vertexMetricText.textContent = data.metric;

    // Clear and build thumbs row
    if (galleryThumbsRow) {
      galleryThumbsRow.innerHTML = '';
      data.images.forEach((imgData, index) => {
        const thumb = document.createElement('div');
        thumb.className = `gal-thumb ${index === 0 ? 'active' : ''}`;
        thumb.setAttribute('data-img', imgData.src);
        thumb.setAttribute('data-title', imgData.title);
        thumb.setAttribute('data-desc', imgData.desc);
        
        const img = document.createElement('img');
        img.src = imgData.src;
        img.alt = imgData.title;
        
        thumb.appendChild(img);
        galleryThumbsRow.appendChild(thumb);
      });
    }

    // Load first image as main
    if (data.images.length > 0) {
      setMainImage(data.images[0].src, data.images[0].title, data.images[0].desc);
    }
  }

  function setMainImage(src, title, desc) {
    if (galleryMainImg) {
      galleryMainImg.src = src;
      galleryMainImg.alt = title;
      galleryMainImg.setAttribute('title', desc);
    }
    if (galleryTitle) galleryTitle.textContent = title;
  }

  // Handle thumbnail clicks dynamically
  if (galleryThumbsRow) {
    galleryThumbsRow.addEventListener('click', (e) => {
      const thumb = e.target.closest('.gal-thumb');
      if (thumb) {
        document.querySelectorAll('.gal-thumb').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
        const src = thumb.getAttribute('data-img');
        const title = thumb.getAttribute('data-title');
        const desc = thumb.getAttribute('data-desc');
        setMainImage(src, title, desc);
      }
    });
  }

  // Initialize first tab
  if (vertexTabs.length > 0) {
    loadVertexTab('erp');
  }

  // Unified robust click handler using event delegation for tabs
  document.addEventListener('click', (e) => {
    // 1. Slide 11: Prezi Card Zoom Nodes
    const cardNode = e.target.closest('.prezi-card-node:not(.hanvin-card-node)');
    if (cardNode) {
      e.preventDefault();
      const target = cardNode.getAttribute('data-target');
      const container = document.getElementById('preziContainer');
      const exitBtn = document.getElementById('exitPreziBtn');
      if (container && exitBtn) {
        container.classList.remove('active-vertex');
        container.classList.add(`active-${target}`);
        exitBtn.style.display = 'flex';
      }
      return;
    }

    // 2. Slide 12: Hanvin Prezi Zoom Nodes
    const hanvinNode = e.target.closest('.hanvin-card-node');
    if (hanvinNode) {
      e.preventDefault();
      const target = hanvinNode.getAttribute('data-target');
      const container = document.getElementById('hanvinPreziContainer');
      const exitBtn = document.getElementById('exitHanvinPreziBtn');
      if (container && exitBtn) {
        container.classList.remove('active-school', 'active-lgu', 'active-warehouse', 'active-offices');
        container.classList.add(`active-${target}`);
        exitBtn.style.display = 'flex';
      }
      return;
    }

    // 3. Slide 11: Prezi Exit Zoom Button
    const exitPrezi = e.target.closest('#exitPreziBtn');
    if (exitPrezi) {
      e.preventDefault();
      const container = document.getElementById('preziContainer');
      if (container) {
        container.classList.remove('active-vertex');
      }
      exitPrezi.style.display = 'none';
      return;
    }

    // 4. Slide 12: Hanvin Prezi Exit Zoom Button
    const exitHanvin = e.target.closest('#exitHanvinPreziBtn');
    if (exitHanvin) {
      e.preventDefault();
      const container = document.getElementById('hanvinPreziContainer');
      if (container) {
        container.classList.remove('active-school', 'active-lgu', 'active-warehouse', 'active-offices');
      }
      exitHanvin.style.display = 'none';
      return;
    }

    // 2. Vertex Inner Product Tabs Switcher
    const vTab = e.target.closest('.vertex-tab');
    if (vTab) {
      e.preventDefault();
      const target = vTab.getAttribute('data-target');
      const vTabs = document.querySelectorAll('.vertex-tab');
      if (vTabs.length > 0) {
        vTabs.forEach(t => t.classList.remove('active'));
        vTab.classList.add('active');
        loadVertexTab(target);
      }
      return;
    }
  });

  // Present Fullscreen API & Fallback present-mode Toggle
  const presentBtn = document.getElementById('presentBtn');
  const exitPresentBtn = document.getElementById('exitPresentBtn');

  function enterPresentMode() {
    document.body.classList.add('present-mode');
    // Try browser fullscreen
    document.documentElement.requestFullscreen().catch(err => {
      console.log(`HTML5 fullscreen request bypassed/blocked: ${err.message}`);
    });
  }

  function exitPresentMode() {
    document.body.classList.remove('present-mode');
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(err => {});
    }
  }

  if (presentBtn) {
    presentBtn.addEventListener('click', () => {
      if (!document.body.classList.contains('present-mode')) {
        enterPresentMode();
      } else {
        exitPresentMode();
      }
    });

    document.addEventListener('fullscreenchange', () => {
      if (document.fullscreenElement) {
        document.body.classList.add('present-mode');
        presentBtn.innerHTML = '❌ Exit Fullscreen';
      } else {
        presentBtn.innerHTML = '📺 Present Fullscreen';
      }
    });
  }

  if (exitPresentBtn) {
    exitPresentBtn.addEventListener('click', exitPresentMode);
  }

  // Escape key exits present-mode and Prezi zoom modes
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'Esc') {
      exitPresentMode();
      
      // Reset Slide 11 Prezi
      const container11 = document.getElementById('preziContainer');
      const exit11 = document.getElementById('exitPreziBtn');
      if (container11 && exit11) {
        container11.classList.remove('active-vertex');
        exit11.style.display = 'none';
      }
      
      // Reset Slide 12 Prezi
      const container12 = document.getElementById('hanvinPreziContainer');
      const exit12 = document.getElementById('exitHanvinPreziBtn');
      if (container12 && exit12) {
        container12.classList.remove('active-school', 'active-lgu', 'active-warehouse', 'active-offices');
        exit12.style.display = 'none';
      }
    }
  });

  /* ==========================================================================
     Three.js 3D WebGL Solar System (Title Slide)
     ========================================================================== */
  
  function initThreeSolarSystem() {
    if (typeof THREE === 'undefined') {
      setTimeout(initThreeSolarSystem, 100);
      return;
    }

    const container = document.getElementById('solarSystemContainer');
    if (!container) return;

    let width = container.clientWidth;
    let height = container.clientHeight;

    if (width === 0 || height === 0) {
      setTimeout(initThreeSolarSystem, 100);
      return;
    }

    // Create Scene, Camera, WebGLRenderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 7.5, 13);
    camera.lookAt(0, 0, 0);

    // Low-end PC optimization: disable antialiasing, cap pixel ratio at 1.0, and specify low-power GPU preference
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(1.0);
    container.appendChild(renderer.domElement);

    // Objects Group
    const solarGroup = new THREE.Group();
    scene.add(solarGroup);

    // Central Sun (glowing mesh sphere - segment count reduced for performance)
    const sunGeometry = new THREE.SphereGeometry(1.1, 16, 16);
    const sunMaterial = new THREE.MeshBasicMaterial({ 
      color: 0x0ea5e9, 
      wireframe: true, 
      transparent: true, 
      opacity: 0.18 
    });
    const sunMesh = new THREE.Mesh(sunGeometry, sunMaterial);
    solarGroup.add(sunMesh);

    // Central Sun Glow Ring (segment count reduced for performance)
    const glowGeo = new THREE.RingGeometry(1.2, 1.25, 32);
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.3 });
    const glowRing = new THREE.Mesh(glowGeo, glowMat);
    glowRing.rotation.x = Math.PI / 2;
    solarGroup.add(glowRing);

    const orbitMats = [];
    function create3DOrbit(radius) {
      const points = [];
      for (let i = 0; i <= 64; i++) {
        const theta = (i / 64) * Math.PI * 2;
        points.push(new THREE.Vector3(Math.cos(theta) * radius, 0, Math.sin(theta) * radius));
      }
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.12 });
      orbitMats.push(material);
      const line = new THREE.Line(geometry, material);
      solarGroup.add(line);
    }
    
    create3DOrbit(3.2); // Inner orbit
    create3DOrbit(5.0); // Middle orbit
    create3DOrbit(6.8); // Outer orbit

    // Planets configuration (radius, speed, size, color, HTML label id)
    const planets = [
      { id: 'lbl-hanvins', radius: 3.2, angle: 0, speed: 0.007, size: 0.22, color: 0x0ea5e9 },
      
      { id: 'lbl-vertex', radius: 5.0, angle: 0, speed: 0.005, size: 0.22, color: 0x38bdf8 },
      { id: 'lbl-men2solutions', radius: 5.0, angle: Math.PI, speed: 0.005, size: 0.20, color: 0xc084fc },
      
      { id: 'lbl-men2parent', radius: 6.8, angle: 0, speed: 0.0035, size: 0.24, color: 0xf97316 },
      { id: 'lbl-mamapina', radius: 6.8, angle: Math.PI, speed: 0.0035, size: 0.18, color: 0x7dd3fc }
    ];

    // Create 3D spheres for each planet (invisible coordinates anchors)
    planets.forEach(p => {
      const geometry = new THREE.SphereGeometry(p.size, 8, 8);
      const material = new THREE.MeshBasicMaterial({ 
        transparent: true,
        opacity: 0.0
      });
      p.mesh = new THREE.Mesh(geometry, material);
      solarGroup.add(p.mesh);
    });

    // Create a sub-system group for MEN2 parent and its moons
    const men2Group = new THREE.Group();
    solarGroup.add(men2Group);

    // Create the moons inside the sub-system
    const moons = [
      { id: 'lbl-men2dagupan', radius: 1.15, angle: 0, speed: 0.022, size: 0.15, color: 0xf97316 },
      { id: 'lbl-men2marikina', radius: 1.15, angle: (Math.PI * 2) / 3, speed: 0.022, size: 0.15, color: 0x38bdf8 },
      { id: 'lbl-jcbs', radius: 1.15, angle: (Math.PI * 4) / 3, speed: 0.022, size: 0.15, color: 0xf97316 }
    ];

    // Moon 3D meshes (invisible anchors)
    moons.forEach(m => {
      const geometry = new THREE.SphereGeometry(m.size, 8, 8);
      const material = new THREE.MeshBasicMaterial({ 
        transparent: true,
        opacity: 0.0
      });
      m.mesh = new THREE.Mesh(geometry, material);
      men2Group.add(m.mesh);
    });

    // Create a 3D orbit line for the moons around the MEN2 parent
    const moonOrbitPoints = [];
    for (let i = 0; i <= 32; i++) {
      const theta = (i / 32) * Math.PI * 2;
      moonOrbitPoints.push(new THREE.Vector3(Math.cos(theta) * 1.15, 0, Math.sin(theta) * 1.15));
    }
    const moonOrbitGeo = new THREE.BufferGeometry().setFromPoints(moonOrbitPoints);
    const moonOrbitMat = new THREE.LineBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.12 });
    const moonOrbitLine = new THREE.Line(moonOrbitGeo, moonOrbitMat);
    men2Group.add(moonOrbitLine);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0x0ea5e9, 2.0, 40);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);

    // Sync WebGL colors with Light/Dark Mode
    const updateThreeTheme = () => {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      const cSky = isLight ? 0x0284c7 : 0x38bdf8;
      const cSkyD = isLight ? 0x0284c7 : 0x0ea5e9;
      const cOrg = isLight ? 0xea580c : 0xf97316;
      sunMaterial.color.setHex(cSkyD);
      glowMat.color.setHex(cSky);
      pointLight.color.setHex(cSkyD);
      moonOrbitMat.color.setHex(cOrg);
      orbitMats.forEach(m => m.color.setHex(cSky));
    };
    const observer = new MutationObserver(updateThreeTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    updateThreeTheme();

    const sunOverlay = document.getElementById('threeSunOverlay');

    // 2D Projection Update function with 3D Depth Scaling & Layer Overlap
    function updateOverlayPos(mesh, element, radius) {
      if (!element) return;
      const pos = new THREE.Vector3();
      mesh.getWorldPosition(pos);
      
      // Calculate depth scaling factor based on Z (goes from -radius to +radius)
      let scale = 1.0;
      let zIndex = 10; // Sun sits at zIndex 10
      if (radius) {
        const depthFactor = (pos.z + radius) / (2 * radius); // 0.0 (farthest) to 1.0 (closest)
        scale = 0.7 + depthFactor * 0.45; // scale from 0.7x to 1.15x
        zIndex = pos.z > 0 ? 20 : 8; // Bring in front of Sun (zIndex 20) or behind Sun (zIndex 8)
      }
      
      pos.project(camera);
      
      const x = (pos.x * 0.5 + 0.5) * width;
      const y = (pos.y * -0.5 + 0.5) * height;
      
      element.style.left = `${x}px`;
      element.style.top = `${y}px`;
      element.style.transform = `translate(-50%, -50%) scale(${scale})`;
      element.style.zIndex = zIndex;
    }

    // Animation Render Loop (optimized to throttle WebGL draws at 30fps for low-end machines)
    let lastRenderTime = 0;
    const renderInterval = 1000 / 30; // 30 FPS

    function animate(currentTime) {
      requestAnimationFrame(animate);
      if (!isTitleSlideActive) return;

      const timeNow = currentTime || performance.now();
      const elapsed = timeNow - lastRenderTime;
      if (elapsed < renderInterval) return;
      lastRenderTime = timeNow - (elapsed % renderInterval);

      // Rotate planets
      planets.forEach(p => {
        p.angle += p.speed;
        p.mesh.position.x = Math.cos(p.angle) * p.radius;
        p.mesh.position.z = Math.sin(p.angle) * p.radius;
        p.mesh.rotation.y += 0.01;

        // Keep the sub-system group centered on the parent planet
        if (p.id === 'lbl-men2parent') {
          men2Group.position.copy(p.mesh.position);
        }
      });

      // Rotate moons inside their sub-system
      moons.forEach(m => {
        m.angle += m.speed;
        m.mesh.position.x = Math.cos(m.angle) * m.radius;
        m.mesh.position.z = Math.sin(m.angle) * m.radius;
      });

      // Slowly spin the solar system base
      solarGroup.rotation.y = Date.now() * 0.0001;

      // Cinematic Camera Sway (provides organic 3D movement & parallax automatically)
      const time = Date.now() * 0.00035;
      camera.position.x = Math.sin(time) * 1.8;
      camera.position.y = 7.0 + Math.cos(time * 0.75) * 0.5;
      camera.position.z = 13.0 + Math.sin(time * 0.45) * 1.0;
      camera.lookAt(0, 0, 0);

      // Render WebGL Frame
      renderer.render(scene, camera);

      // Project 3D positions to 2D HTML labels (passing radius for planet scale/z-index updates)
      updateOverlayPos(sunMesh, sunOverlay);
      planets.forEach(p => {
        updateOverlayPos(p.mesh, document.getElementById(p.id), p.radius);
      });
      moons.forEach(m => {
        updateOverlayPos(m.mesh, document.getElementById(m.id), 6.8);
      });

    }

    animate();

    // Resize Handler
    window.addEventListener('resize', () => {
      if (!container) return;
      width = container.clientWidth;
      height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
  }

  // Run Three.js Solar System Setup once layout is loaded
  // Moved to loadSlides() to ensure the container is present

  // Edge Click Navigation Zone listeners
  const clickZoneLeft = document.getElementById('clickZoneLeft');
  const clickZoneRight = document.getElementById('clickZoneRight');
  if (clickZoneLeft && clickZoneRight) {
    clickZoneLeft.addEventListener('click', (e) => {
      e.stopPropagation();
      goToSlide(currentSlideIndex - 1);
    });
    clickZoneRight.addEventListener('click', (e) => {
      e.stopPropagation();
      goToSlide(currentSlideIndex + 1);
    });
  }

  /* ==========================================================================
     Slide 10 Telemetry Log Simulator
     ========================================================================== */
  const consoleLogPool = [
    { text: "ORDER #1904: Noodles sync -> Dagupan Hub", color: "#fb923c" },
    { text: "STOCK SYNC: O!Save Mapandan updated (+120 cases)", color: "#38bdf8" },
    { text: "ROUTING RUN: Automated route optimization finished", color: "#a5f3fc" },
    { text: "OIL PRODUCT STOCK: Marikina Hub -> O!Save South NCR", color: "#38bdf8" },
    { text: "FLEET STATS: Truck #08 registered at Pangasinan checkpoint", color: "#a5f3fc" },
    { text: "SAAS SYNC: Dealerover client terminal 12 connection OK", color: "#22c55e" },
    { text: "BULK DISPATCH: 140 crates of Mama Pina's dispatched", color: "#fb923c" },
    { text: "STOCK WARNING: Low oil inventory alert at Marikina Hub (resolved)", color: "#e11d48" },
    { text: "REPLENISH SYNC: O!Save Hanvin triggers batch requisition", color: "#a855f7" }
  ];

  function runTelemetrySimulator() {
    const consoleContainer = document.getElementById('logConsoleContainer');
    if (!consoleContainer) return;

    const logIdx = Math.floor(Math.random() * consoleLogPool.length);
    const logItem = consoleLogPool[logIdx];

    const now = new Date();
    const timeStr = `[${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}]`;

    const row = document.createElement('div');
    row.style.opacity = '0';
    row.style.transform = 'translateY(-5px)';
    row.style.transition = 'all 0.3s ease';
    row.style.color = logItem.color;
    row.textContent = `${timeStr} ${logItem.text}`;

    consoleContainer.appendChild(row);

    setTimeout(() => {
      row.style.opacity = '1';
      row.style.transform = 'translateY(0)';
    }, 50);

    while (consoleContainer.children.length > 4) {
      consoleContainer.removeChild(consoleContainer.firstChild);
    }
  }

  // Poll simulator logs
  setInterval(runTelemetrySimulator, 2500);

  /* ==========================================================================
     Dynamic Slide Loading
     ========================================================================== */
  const slideNamesToLoad = window.PresentationConfig ? window.PresentationConfig.slides.map(s => s.file) : [];

  async function loadSlides() {
    let htmlContent = "";

    // Fetch project data for templating
    let projectData = {};
    try {
      const resp = await fetch(`project_data.json?t=${Date.now()}`, { cache: 'no-store' });
      if (resp.ok) {
        projectData = await resp.json();
      }
    } catch(e) { 
      console.warn("No project_data.json found or error loading it.", e); 
    }

    for (const name of slideNamesToLoad) {
      try {
        const response = await fetch(`slides/${name}?t=${Date.now()}`, { cache: 'no-store' });
        let text = await response.text();

        // Process template variables
        text = text.replace(/\{\{([^}]+)\}\}/g, (match, key) => {
          let val = projectData[key];
          if (typeof val === 'object') {
             // For JSON arrays injected into data-* attributes
             return JSON.stringify(val).replace(/'/g, "&#39;");
          }
          return val !== undefined ? val : match;
        });

        htmlContent += text;
      } catch (err) {
        console.error("Failed to load slide:", name, err);
      }
    }
    slidesContainer.innerHTML = htmlContent;
    
    // Execute all dynamically loaded scripts
    const scripts = slidesContainer.querySelectorAll('script');
    scripts.forEach(oldScript => {
      const newScript = document.createElement('script');
      Array.from(oldScript.attributes).forEach(attr => newScript.setAttribute(attr.name, attr.value));
      newScript.appendChild(document.createTextNode(oldScript.innerHTML));
      oldScript.parentNode.replaceChild(newScript, oldScript);
    });
    
    // Update global variables
    slides = document.querySelectorAll('.slide');
    totalSlides = slides.length;
    
    checkWidth();
    initProgressDots();
    goToSlide(0);
    initThreeSolarSystem();
  }

  // App Initialization
  loadSlides();
});
