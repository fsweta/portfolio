// Fetches portfolio content from data.json and renders it into the page.
async function loadPortfolio() {
  let data;
  try {
    const res = await fetch("/data.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
  } catch (err) {
    console.log("[v0] Failed to load data.json:", err.message);
    document.getElementById("hero-name").textContent = "Sweta Singh";
    return;
  }

  renderHero(data);
  renderAbout(data);
  renderSkills(data.skills);
  renderProjects(data.projects);
  renderContact(data.contact);
  renderFooter(data);

  setupReveal();
  setupContactForm();
  setupThemeToggle();
}

function renderHero(data) {
  document.getElementById("hero-role").textContent = data.role;
  document.getElementById("hero-name").textContent = data.name;
  document.getElementById("hero-tagline").textContent = data.tagline;
  document.getElementById("nav-brand").textContent = initials(data.name);
  document.title = `${data.name} — ${data.role}`;
  
  if (data.heroImage) {
    const heroImg = document.getElementById("hero-image");
    if (heroImg) {
      heroImg.src = data.heroImage;
      heroImg.alt = data.name;
    }
  }
}

function renderAbout(data) {
  document.getElementById("about-text").textContent = data.about;

  const edu = data.education;
  const card = document.getElementById("education-card");
  card.innerHTML = `
    <p class="edu-degree"></p>
    <p class="edu-college"></p>
    <span class="edu-year"></span>
  `;
  card.querySelector(".edu-degree").textContent = edu.degree;
  card.querySelector(".edu-college").textContent = edu.college;
  card.querySelector(".edu-year").textContent = edu.year;
  
  if (data.aboutImage) {
    const aboutImg = document.getElementById("about-image");
    if (aboutImg) {
      aboutImg.src = data.aboutImage;
      aboutImg.alt = "About " + data.name;
    }
  }
}

function renderSkills(skills) {
  const grid = document.getElementById("skills-grid");
  grid.innerHTML = "";
  skills.forEach((skill) => {
    const li = document.createElement("li");
    li.className = "skill-card reveal";
    const name = document.createElement("p");
    name.className = "skill-name";
    name.textContent = skill.name;
    const level = document.createElement("p");
    level.className = "skill-level";
    level.textContent = skill.level;
    li.append(name, level);
    grid.appendChild(li);
  });
}

function renderProjects(projects) {
  const grid = document.getElementById("projects-grid");
  grid.innerHTML = "";
  projects.forEach((project) => {
    const card = document.createElement("article");
    card.className = "project-card reveal";
    
    if (project.imagePosition) {
      card.classList.add(`project-card--${project.imagePosition}`);
    }

    if (project.image) {
      const imgWrap = document.createElement("div");
      imgWrap.className = "project-image-wrap";
      const img = document.createElement("img");
      img.src = project.image;
      img.alt = project.title;
      img.className = "project-image";
      imgWrap.appendChild(img);
      card.appendChild(imgWrap);
    }

    const content = document.createElement("div");
    content.className = "project-content";

    const title = document.createElement("h3");
    title.textContent = project.title;

    const desc = document.createElement("p");
    desc.textContent = project.description;

    const tags = document.createElement("ul");
    tags.className = "project-tags";
    project.tags.forEach((tag) => {
      const t = document.createElement("li");
      t.textContent = tag;
      tags.appendChild(t);
    });

    const link = document.createElement("a");
    link.className = "project-link";
    link.href = project.link;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "View project \u2192";

    content.append(title, desc, tags, link);
    card.appendChild(content);
    grid.appendChild(card);
  });
}

function renderContact(contact) {
  // Email and links are now in the form, but we can remove this if no longer needed
  // This function kept for backward compatibility
}

function renderFooter(data) {
  document.getElementById("footer-text").textContent =
    `\u00A9 ${new Date().getFullYear()} ${data.name}. Built with HTML, CSS & JavaScript.`;
}

function initials(name) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// Fade-in sections on scroll
function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  items.forEach((el) => observer.observe(el));
}

loadPortfolio();

// Form handling
function setupContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    
    // Clear previous errors
    form.querySelectorAll(".form-group").forEach((group) => {
      group.classList.remove("error");
    });

    // Validate form
    const name = document.getElementById("form-name").value.trim();
    const email = document.getElementById("form-email").value.trim();
    const phone = document.getElementById("form-phone").value.trim();
    const message = document.getElementById("form-message").value.trim();

    let isValid = true;

    // Validation checks
    if (!name) {
      showError("form-name", "Name is required");
      isValid = false;
    }

    if (!email) {
      showError("form-email", "Email is required");
      isValid = false;
    } else if (!isValidEmail(email)) {
      showError("form-email", "Please enter a valid email");
      isValid = false;
    }

    if (phone && !isValidPhone(phone)) {
      showError("form-phone", "Please enter a valid phone number");
      isValid = false;
    }

    if (!message) {
      showError("form-message", "Message is required");
      isValid = false;
    }

    if (isValid) {
      // Show success message
      form.style.display = "none";
      document.getElementById("success-message").style.display = "block";
      
      // Optional: Reset form after 3 seconds and hide success message
      setTimeout(() => {
        form.reset();
        form.style.display = "flex";
        document.getElementById("success-message").style.display = "none";
      }, 5000);
    }
  });
}

function showError(fieldId, message) {
  const field = document.getElementById(fieldId);
  const errorId = `error-${fieldId.replace("form-", "")}`;
  const errorEl = document.getElementById(errorId);
  
  field.parentElement.classList.add("error");
  errorEl.textContent = message;
}

function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function isValidPhone(phone) {
  // Simple validation: at least 10 digits
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 10;
}

// Theme toggle functionality
function setupThemeToggle() {
  const toggle = document.getElementById("theme-toggle");
  const icon = document.getElementById("theme-icon");
  const html = document.documentElement;

  // Initialize theme from localStorage or system preference
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme) {
    setTheme(savedTheme);
  } else {
    // Check system preference
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(prefersDark ? "dark" : "light");
  }

  toggle.addEventListener("click", () => {
    const currentTheme = html.classList.contains("light-mode") ? "light" : "dark";
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("portfolio-theme", newTheme);
  });

  function setTheme(theme) {
    if (theme === "light") {
      html.classList.add("light-mode");
      icon.textContent = "☀️";
    } else {
      html.classList.remove("light-mode");
      icon.textContent = "🌙";
    }
  }
}
