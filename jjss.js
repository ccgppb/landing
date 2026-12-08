(function () {
  'use strict';

  var menuToggle = document.getElementById('menuToggle');
  var sidebar = document.getElementById('sidebar');
  var overlay = document.getElementById('sidebarOverlay');
  var sidebarNav = sidebar.querySelector('.sidebar__nav');
  var navLinks = sidebar.querySelectorAll('.sidebar__nav a');

  var scrollTopButton = document.getElementById('scrollTop');
  if (scrollTopButton) {
    function updateScrollTopVisibility() {
      scrollTopButton.hidden = window.scrollY < 350;
    }

    window.addEventListener('scroll', updateScrollTopVisibility, { passive: true });
    updateScrollTopVisibility();
    scrollTopButton.addEventListener('click', function () {
      var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  function closeMenu() {
    sidebar.classList.remove('is-open');
    overlay.classList.remove('is-visible');
    menuToggle.classList.remove('is-active');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  menuToggle.addEventListener('click', function () {
    var isOpen = sidebar.classList.toggle('is-open');
    overlay.classList.toggle('is-visible', isOpen);
    menuToggle.classList.toggle('is-active', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  overlay.addEventListener('click', closeMenu);
  navLinks.forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  var sections = document.querySelectorAll('main section[id]');
  var currentPage = window.location.pathname.split('/').pop() || 'index.html';
  function updateActiveNav() {
    if (!sections.length) {
      return;
    }

    var position = window.scrollY + 140;
    var isAtPageBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    var activeSection = isAtPageBottom ? sections[sections.length - 1] : sections[0];
    if (!isAtPageBottom) {
      sections.forEach(function (section) {
        if (position >= section.offsetTop) {
          activeSection = section;
        }
      });
    }
    if (!activeSection) {
      return;
    }

    var activeLink = null;
    navLinks.forEach(function (link) {
      var href = link.getAttribute('href');
      var isCurrentPage = currentPage !== 'index.html' && href === currentPage;
      var isCurrentSection = href === '#' + activeSection.id || link.getAttribute('data-section') === activeSection.id;
      var isActive = isCurrentSection || isCurrentPage;
      link.classList.toggle('active', isActive);
      if (isActive && !activeLink) {
        activeLink = link;
      }
    });
    if (activeLink) {
      var indicatorOffset = activeLink.offsetTop + (activeLink.offsetHeight - 42) / 2;
      sidebarNav.style.setProperty('--active-indicator-offset', indicatorOffset + 'px');
    }
  }
  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  var revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealElements.forEach(function (element) { observer.observe(element); });
  } else {
    revealElements.forEach(function (element) { element.classList.add('is-visible'); });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (event) {
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  var upcomingEvents = document.getElementById('upcomingEvents');
  if (upcomingEvents) {
    var calendarEvents = [
      { title: 'Conduct of the Annual Physical Count or Inventory of Supplies and Materials, Semi-Expendable Properties, and Property, Plant, and Equipment FY 2026', start: '2027-01-11T00:00:00+08:00', end: '2027-01-14T00:00:00+08:00', location: 'GPPB-TSO Building', allDay: true, color: 'blue' },
      { title: 'Technical Writing Workshop - Batch 2', start: '2027-01-12T00:00:00+08:00', end: '2027-01-14T00:00:00+08:00', location: 'GPPB-TSO Building', allDay: true, color: 'blue' },
      { title: 'Conduct of Dire Safety Orientation and Fire Drill', start: '2027-01-19T00:00:00+08:00', end: '2027-01-19T00:00:00+08:00', location: 'GPPB-TSO Building', allDay: true, color: 'blue' },
      { title: 'Conduct of Earthquake Preparedness Orientation and Drill', start: '2027-01-26T00:00:00+08:00', end: '2027-01-27T00:00:00+08:00', location: 'GPPB-TSO Building', allDay: true, color: 'blue' },
      { title: 'COA Recognition', start: '2027-01-28T00:00:00+08:00', end: '2027-01-28T00:00:00+08:00', location: 'TBD', allDay: true, color: 'green' }
    ];
    var eventColors = {
      blue: { background: '#e6f2fb', border: '#c6dff2', accent: '#0078d4' },
      green: { background: '#e2f0d9', border: '#a9d18e', accent: '#548235' },
      red: { background: '#fce4e4', border: '#f4b7b7', accent: '#c62828' },
      yellow: { background: '#fff2cc', border: '#f2d675', accent: '#bf9000' },
      orange: { background: '#fce4d6', border: '#f4b183', accent: '#c65911' },
      purple: { background: '#e4dfec', border: '#b4a7d6', accent: '#7030a0' }
    };

    function formatCalendarDate(value, options) {
      return new Intl.DateTimeFormat('en-PH', Object.assign({
        timeZone: 'Asia/Manila'
      }, options)).format(new Date(value));
    }

    function renderUpcomingEvents() {
      var now = Date.now();
      var events = calendarEvents
        .filter(function (event) { return new Date(event.start).getTime() >= now; })
        .sort(function (a, b) { return new Date(a.start).getTime() - new Date(b.start).getTime(); })
        .slice(0, 3);

      upcomingEvents.textContent = '';
      if (!events.length) {
        var emptyMessage = document.createElement('p');
        emptyMessage.className = 'calendar-empty';
        emptyMessage.textContent = 'No upcoming events are listed. Update the calendarEvents list in jjss.js.';
        upcomingEvents.appendChild(emptyMessage);
        return;
      }

      events.forEach(function (event) {
        var article = document.createElement('article');
        article.className = 'update reveal is-visible';
        var eventColor = eventColors[event.color] || eventColors.blue;
        article.style.setProperty('--event-background', eventColor.background);
        article.style.setProperty('--event-border', eventColor.border);
        article.style.setProperty('--event-accent', eventColor.accent);

        var time = document.createElement('time');
        time.dateTime = event.start;
        var day = document.createElement('strong');
        day.textContent = formatCalendarDate(event.start, { day: '2-digit' });
        var month = document.createElement('span');
        month.textContent = formatCalendarDate(event.start, { month: 'short', year: 'numeric' }).toUpperCase();
        time.appendChild(day);
        time.appendChild(month);

        var details = document.createElement('div');
        var type = document.createElement('p');
        type.className = 'update__type';
        type.textContent = 'Annual calendar';
        var title = document.createElement('h3');
        title.textContent = event.title;
        var schedule = document.createElement('p');
        schedule.className = 'update__schedule';
        if (event.allDay) {
          var startDate = formatCalendarDate(event.start, { month: 'short', day: 'numeric', year: 'numeric' });
          var endDate = formatCalendarDate(event.end, { month: 'short', day: 'numeric', year: 'numeric' });
          schedule.textContent = 'All day · ' + startDate + '–' + endDate + (event.location ? ' · ' + event.location : '');
        } else {
          var startTime = formatCalendarDate(event.start, { hour: 'numeric', minute: '2-digit' });
          var endTime = formatCalendarDate(event.end, { hour: 'numeric', minute: '2-digit' });
          schedule.textContent = startTime + ' – ' + endTime + (event.location ? ' · ' + event.location : '');
        }
        details.appendChild(type);
        details.appendChild(title);
        details.appendChild(schedule);

        var link = document.createElement('a');
        link.href = '#annual-calendar';
        link.setAttribute('aria-label', 'View annual calendar');
        link.textContent = '→';

        article.appendChild(time);
        article.appendChild(details);
        article.appendChild(link);
        upcomingEvents.appendChild(article);
      });
    }

    renderUpcomingEvents();
    window.setInterval(renderUpcomingEvents, 60000);
  }
})();
