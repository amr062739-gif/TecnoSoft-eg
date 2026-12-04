/* =========================================================
   TecnoSoft — script.js
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- القائمة المنسدلة (Hamburger) ---------- */
  var hamburgerBtn = document.getElementById('hamburgerBtn');
  var mobileMenu = document.getElementById('mobileMenu');
  var mobileMenuClose = document.getElementById('mobileMenuClose');

  function openMenu () {
    mobileMenu.classList.add('open');
    hamburgerBtn.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu () {
    mobileMenu.classList.remove('open');
    hamburgerBtn.classList.remove('open');
    document.body.style.overflow = '';
  }
  if (hamburgerBtn) {
    hamburgerBtn.addEventListener('click', function () {
      mobileMenu.classList.contains('open') ? closeMenu() : openMenu();
    });
  }
  if (mobileMenuClose) mobileMenuClose.addEventListener('click', closeMenu);
  document.querySelectorAll('.mobile-menu a').forEach(function (a) {
    a.addEventListener('click', closeMenu);
  });

  /* ---------- التبويبات (Tabs) لكل الأقسام ---------- */
  document.querySelectorAll('.tabs-nav').forEach(function (nav) {
    var buttons = nav.querySelectorAll('button');
    var container = nav.parentElement;
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetId = btn.getAttribute('data-tab');
        buttons.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        container.querySelectorAll('.tab-panel').forEach(function (panel) {
          panel.classList.remove('is-active');
        });
        var target = document.getElementById(targetId);
        if (target) target.classList.add('is-active');
      });
    });
  });

  /* ---------- سلايدر الصفحة الرئيسية ---------- */
  var track = document.getElementById('sliderTrack');
  if (track) {
    var slides = Array.prototype.slice.call(track.querySelectorAll('.slide'));
    var dotsWrap = document.getElementById('sliderDots');
    var current = 0;
    var timer;

    slides.forEach(function (_, i) {
      var dot = document.createElement('button');
      if (i === 0) dot.classList.add('is-active');
      dot.setAttribute('aria-label', 'الشريحة ' + (i + 1));
      dot.addEventListener('click', function () { goTo(i); });
      dotsWrap.appendChild(dot);
    });
    var dots = Array.prototype.slice.call(dotsWrap.querySelectorAll('button'));

    function render () {
      slides.forEach(function (s, i) { s.classList.toggle('is-active', i === current); });
      dots.forEach(function (d, i) { d.classList.toggle('is-active', i === current); });
    }
    function goTo (i) {
      current = (i + slides.length) % slides.length;
      render();
      restart();
    }
    function next () { goTo(current + 1); }
    function prev () { goTo(current - 1); }
    function restart () {
      clearInterval(timer);
      timer = setInterval(next, 5500);
    }

    document.getElementById('nextSlide').addEventListener('click', next);
    document.getElementById('prevSlide').addEventListener('click', prev);

    /* دعم اللمس على الموبايل */
    var startX = 0;
    track.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', function (e) {
      var diff = e.changedTouches[0].clientX - startX;
      if (diff > 50) prev();
      else if (diff < -50) next();
    }, { passive: true });

    restart();
  }

  /* ---------- تأثير الظهور عند التمرير ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- زر العودة للأعلى + تفعيل رابط التنقل الحالي ---------- */
  var scrollTopBtn = document.getElementById('scrollTopBtn');
  window.addEventListener('scroll', function () {
    if (window.scrollY > 420) scrollTopBtn.classList.add('show');
    else scrollTopBtn.classList.remove('show');
  });
  scrollTopBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- نموذج التواصل ---------- */
  var form = document.getElementById('contactForm');
  var formSuccess = document.getElementById('formSuccess');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }

      var data = new FormData(form);
      var name = data.get('name');
      var phone = data.get('phone');
      var email = data.get('email');
      var service = data.get('service');
      var message = data.get('message');

      /* إرسال البيانات مباشرة كرسالة واتساب جاهزة (لا يوجد خادم في GitHub Pages) */
      var text = 'طلب جديد من موقع TecnoSoft%0A' +
                 'الاسم: ' + name + '%0A' +
                 'الهاتف: ' + phone + '%0A' +
                 'البريد الإلكتروني: ' + email + '%0A' +
                 'نوع الخدمة: ' + service + '%0A' +
                 'الرسالة: ' + message;

      formSuccess.classList.add('show');
      form.reset();

      setTimeout(function () {
        window.open('https://wa.me/201069260769?text=' + text, '_blank');
      }, 700);

      setTimeout(function () { formSuccess.classList.remove('show'); }, 6000);
    });
  }

  /* ---------- تسجيل Service Worker لتفعيل PWA ---------- */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('service-worker.js').catch(function () {});
    });
  }

  /* ---------- بانر تثبيت التطبيق (Install Prompt) ---------- */
  var installBanner = document.getElementById('installBanner');
  var installBtn = document.getElementById('installBtn');
  var dismissInstall = document.getElementById('dismissInstall');
  var deferredPrompt = null;
  var DISMISS_KEY = 'tecnosoft_install_dismissed';

  function isStandalone () {
    return window.matchMedia('(display-mode: standalone)').matches ||
           window.navigator.standalone === true;
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    if (!isStandalone() && !sessionStorage.getItem(DISMISS_KEY)) {
      setTimeout(function () { installBanner.classList.add('show'); }, 1800);
    }
  });

  if (installBtn) {
    installBtn.addEventListener('click', function () {
      installBanner.classList.remove('show');
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.finally(function () { deferredPrompt = null; });
      }
    });
  }
  if (dismissInstall) {
    dismissInstall.addEventListener('click', function () {
      installBanner.classList.remove('show');
      sessionStorage.setItem(DISMISS_KEY, '1');
    });
  }

  /* دعم أجهزة iOS / Safari التي لا تدعم beforeinstallprompt */
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (isIOS && !isStandalone() && !sessionStorage.getItem(DISMISS_KEY)) {
    setTimeout(function () {
      document.querySelector('#installBanner .txt strong').textContent = 'ثبّت تطبيق TecnoSoft على iPhone';
      document.querySelector('#installBanner .txt span').textContent = 'اضغط على زر المشاركة ⬆ ثم اختر "إضافة إلى الشاشة الرئيسية"';
      installBtn.style.display = 'none';
      installBanner.classList.add('show');
    }, 1800);
  }

  window.addEventListener('appinstalled', function () {
    installBanner.classList.remove('show');
  });

  /* ============================================================
     المساعد الذكي (AI Assistant) — إجابات فورية بالذكاء الاصطناعي
     المحلي المبني على قاعدة معرفة بمحتوى الموقع (يعمل بالكامل من
     المتصفح بدون خادم، مناسب لاستضافة GitHub Pages).
     ============================================================ */
  var aiToggleBtn = document.getElementById('aiToggleBtn');
  var aiChat = document.getElementById('aiChat');
  var aiChatClose = document.getElementById('aiChatClose');
  var aiChatBody = document.getElementById('aiChatBody');
  var aiChatQuick = document.getElementById('aiChatQuick');
  var aiChatForm = document.getElementById('aiChatForm');
  var aiChatInput = document.getElementById('aiChatInput');

  if (aiToggleBtn && aiChat) {

    var WA = 'https://wa.me/201069260769';
    var waLine = '\n\nللتواصل المباشر وتفاصيل أكثر: ' + WA;

    var knowledgeBase = [
      {
        keywords: ['مرحبا', 'اهلا', 'أهلا', 'السلام عليكم', 'هاي', 'hi', 'hello'],
        answer: 'أهلًا بك في TecnoSoft! 👋 يسعدني مساعدتك، تقدر تسألني عن الكورسات، تدريب الموظفين، عقود الصيانة، تصميم البرمجيات والمواقع، أو طرق التواصل.'
      },
      {
        keywords: ['كورس اطفال', 'اطفال', 'طفلي', 'سن 8', 'من عمر 8', 'صغار'],
        answer: 'عندنا كورس مخصص للأطفال من سن 8 سنوات: أساسيات البرمجة، التفكير المنطقي، Scratch، أساسيات تصميم الألعاب، ومقدمة في الذكاء الاصطناعي — بأسلوب مبسط وممتع.'
      },
      {
        keywords: ['كورس برمجة', 'تعلم برمجة', 'لغات برمجة', 'python', 'بايثون', 'java', 'جافا', 'c++', 'javascript', 'html', 'css', 'sql', 'كورسات البرمجة'],
        answer: 'كورسات البرمجة عندنا تشمل: Python، C، C++، Java، JavaScript، HTML، CSS، SQL، وأساسيات علوم الحاسب، بالإضافة لمسار متكامل لتطوير تطبيقات الويب (Front-End وBack-End وقواعد البيانات).'
      },
      {
        keywords: ['ذكاء اصطناعي', 'ai', 'machine learning', 'تعلم الالة', 'prompt', 'الأوامر'],
        answer: 'كورس الذكاء الاصطناعي عندنا مكثف على 3 أشهر (APP PRO / WEB PRO / AI) تحت إشراف دكاترة جامعيين، ويغطي أساسيات AI وMachine Learning وGenerative AI وهندسة الأوامر (Prompt Engineering) وتطبيقات الذكاء الاصطناعي في البرمجة.'
      },
      {
        keywords: ['جامعة', 'طلاب الجامعات', 'كلية', 'طالب جامعي'],
        answer: 'لطلاب الجامعات عندنا مسار متكامل يشمل: البرمجة، قواعد البيانات، هياكل البيانات والخوارزميات، البرمجة الكائنية، تطوير الويب، الشبكات، هندسة البرمجيات، والذكاء الاصطناعي وML — مع شرح عملي ومشروعات تطبيقية.'
      },
      {
        keywords: ['تدريب موظفين', 'موظفين', 'تدريب الشركات', 'تدريب شركات', 'excel', 'power bi', 'تحليل بيانات', 'موظف'],
        answer: 'برامج تدريب الموظفين تغطي 4 مجالات: تحليل البيانات (Excel المتقدم، Power BI، Dashboards)، الذكاء الاصطناعي في العمل، العلوم الإدارية (إدارة الوقت والفرق)، وبرامج الإدارة وقواعد البيانات — تدريب مخصص حسب احتياج المؤسسة.'
      },
      {
        keywords: ['صيانة', 'عقد صيانة', 'سيرفر', 'سيرفرات', 'شبكات', 'شبكة', 'firewall', 'اختراق', 'حماية'],
        answer: 'عقود الصيانة عندنا تشمل: صيانة البرامج والتطبيقات، صيانة السيرفرات، صيانة أجهزة الكمبيوتر، بناء وتركيب الشبكات (LAN وWi-Fi)، وتأمين الشبكات (Firewall وحماية من الاختراق) لأي شركة أو مؤسسة.'
      },
      {
        keywords: ['تصميم موقع', 'تصميم مواقع', 'موقع الكتروني', 'landing page', 'ويب سايت'],
        answer: 'بنصمم مواقع الشركات والمؤسسات والمواقع التعليمية وصفحات Landing Pages وWeb Applications، مواقع متجاوبة بالكامل مع الهواتف — تقدر تطلب تصميم موقعك من قسم "تصميم البرمجيات".'
      },
      {
        keywords: ['برنامج محاسبي', 'محاسبة', 'مخزون', 'مبيعات', 'برامج ادارية', 'نظام موظفين', 'حضور وانصراف'],
        answer: 'بنصمم برامج محاسبية (مبيعات، مشتريات، مخزون، عملاء وموردين، تقارير مالية) وبرامج إدارية (نظم إدارة موظفين، حضور وانصراف، إدارة مخازن وعملاء) وقواعد بيانات SQL وAccess حسب احتياج نشاطك.'
      },
      {
        keywords: ['سعر', 'أسعار', 'اسعار', 'التكلفة', 'رسوم', 'فلوس', 'تمن'],
        answer: 'الأسعار بتختلف حسب نوع الكورس أو الخدمة والمدة والمستوى، وأفضل طريقة تعرف بيها السعر بالظبط إنك تتواصل معنا مباشرة عبر واتساب وهنرد عليك فورًا.' + waLine
      },
      {
        keywords: ['تواصل', 'رقم', 'تليفون', 'هاتف', 'واتساب', 'whatsapp', 'ايميل', 'بريد الكتروني', 'فيسبوك', 'facebook', 'يوتيوب', 'youtube'],
        answer: 'تقدر تتواصل معنا عبر واتساب مباشرة، أو من خلال صفحة Facebook (TecnoSoftCAI)، أو قناة اليوتيوب Dr. Amr ELghafary، أو المنصة التعليمية، أو التليفون 01099321173.' + waLine
      },
      {
        keywords: ['فرع', 'مكان', 'عنوان', 'اونلاين', 'اوفلاين', 'اماكن'],
        answer: 'التدريب متاح أونلاين وأوفلاين حسب نوع الكورس، وأفضل طريقة تعرف التفاصيل المتاحة حاليًا في منطقتك إنك تتواصل معنا مباشرة عبر واتساب.' + waLine
      },
      {
        keywords: ['من نحن', 'مين انتم', 'دكتور', 'amr', 'الغفاري', 'اشراف'],
        answer: 'TecnoSoft بإشراف Dr.Amr ELghafary ونخبة من الدكاترة المتخصصين في علوم وهندسة الحاسبات، بنقدم خدمات تدريب وبرمجة وذكاء اصطناعي وتصميم مواقع وبرامج بإشراف أكاديمي متخصص 100%.'
      },
      {
        keywords: ['شكرا', 'تسلم', 'ممتاز', 'تمام', 'شكرًا'],
        answer: 'العفو! سعيد إني قدرت أساعدك 🌟 لو عندك أي سؤال تاني أنا موجود.'
      }
    ];

    var fallbackAnswer = 'شكرًا لسؤالك! ده سؤال يحتاج تفاصيل أدق، يفضل تتواصل معنا مباشرة عشان نقدر نرد عليك بدقة.' + waLine;

    var quickReplies = [
      { label: 'كورسات البرمجة', text: 'عايز أعرف تفاصيل كورسات البرمجة' },
      { label: 'الذكاء الاصطناعي', text: 'عندكم كورس ذكاء اصطناعي؟' },
      { label: 'تدريب الموظفين', text: 'عايز تدريب لموظفين شركتي' },
      { label: 'عقود الصيانة', text: 'محتاج عقد صيانة لشركتي' },
      { label: 'تصميم موقع', text: 'عايز أطلب تصميم موقع' },
      { label: 'تواصل معنا', text: 'إزاي أتواصل معاكم؟' }
    ];

    function normalize (text) {
      return (text || '').toLowerCase()
        .replace(/[أإآ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ة/g, 'ه')
        .replace(/[؟!.,،]/g, '')
        .trim();
    }

    /* يزيل "ال" التعريف من أول أي كلمة عشان "الذكاء" يطابق "ذكاء" */
    function stripAl (word) {
      return word.length > 3 && word.indexOf('ال') === 0 ? word.slice(2) : word;
    }

    function findAnswer (userText) {
      var normText = normalize(userText);
      var textWords = normText.split(/\s+/).map(stripAl).filter(Boolean);

      var best = null;
      var bestScore = 0;

      knowledgeBase.forEach(function (entry) {
        entry.keywords.forEach(function (kw) {
          var nkw = normalize(kw);
          var kwWords = nkw.split(/\s+/).map(stripAl).filter(Boolean);
          if (!kwWords.length) return;

          var matchedAll = kwWords.every(function (kwWord) {
            return textWords.some(function (tw) {
              return tw.indexOf(kwWord) !== -1 || kwWord.indexOf(tw) !== -1;
            });
          });

          if (matchedAll && nkw.length > bestScore) {
            bestScore = nkw.length;
            best = entry.answer;
          }
        });
      });

      return best || fallbackAnswer;
    }

    function addMessage (text, who) {
      var msg = document.createElement('div');
      msg.className = 'ai-msg ' + who;
      msg.textContent = text;
      aiChatBody.appendChild(msg);
      aiChatBody.scrollTop = aiChatBody.scrollHeight;
      return msg;
    }

    function showTyping () {
      var typing = document.createElement('div');
      typing.className = 'ai-msg bot typing';
      typing.innerHTML = '<span></span><span></span><span></span>';
      aiChatBody.appendChild(typing);
      aiChatBody.scrollTop = aiChatBody.scrollHeight;
      return typing;
    }

    function respondTo (userText) {
      addMessage(userText, 'user');
      var typingEl = showTyping();
      var delay = 550 + Math.random() * 500;
      setTimeout(function () {
        typingEl.remove();
        addMessage(findAnswer(userText), 'bot');
      }, delay);
    }

    function renderQuickReplies () {
      aiChatQuick.innerHTML = '';
      quickReplies.forEach(function (q) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = q.label;
        btn.addEventListener('click', function () { respondTo(q.text); });
        aiChatQuick.appendChild(btn);
      });
    }

    var chatStarted = false;
    function openChat () {
      aiChat.classList.add('open');
      aiChat.setAttribute('aria-hidden', 'false');
      aiToggleBtn.classList.add('is-open');
      if (!chatStarted) {
        chatStarted = true;
        renderQuickReplies();
        var typingEl = showTyping();
        setTimeout(function () {
          typingEl.remove();
          addMessage('أهلًا بيك في TecnoSoft 👋 أنا المساعد الذكي، تقدر تسألني عن الكورسات، التدريب، الصيانة، تصميم المواقع والبرامج، أو طرق التواصل معنا.', 'bot');
        }, 500);
      }
      setTimeout(function () { aiChatInput.focus(); }, 320);
    }
    function closeChat () {
      aiChat.classList.remove('open');
      aiChat.setAttribute('aria-hidden', 'true');
      aiToggleBtn.classList.remove('is-open');
    }

    aiToggleBtn.addEventListener('click', function () {
      aiChat.classList.contains('open') ? closeChat() : openChat();
    });
    aiChatClose.addEventListener('click', closeChat);

    aiChatForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = aiChatInput.value.trim();
      if (!text) return;
      aiChatInput.value = '';
      respondTo(text);
    });
  }

});
