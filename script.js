/* =====================================================
   CAMPUS SKILLSWAP - FRONTEND SCRIPT (Supabase edition)
   Supabase calls, table/column names, and validation rules
   are unchanged from the original build. Only rendering and
   a few UI-only interactions (pills, ripple, skeletons,
   scroll shadow) were added on top.
===================================================== */

/* ---------- SUPABASE CLIENT SETUP ---------- */
const SUPABASE_URL = "https://kdlwzsrkslfpkuvviajg.supabase.co";

// TODO: paste your Supabase publishable (anon) key here.
// Find it in your Supabase project: Settings -> API -> Project API keys.
const SUPABASE_ANON_KEY = "sb_publishable_xfevVhdi5NjIyyh6sauLTA_CH23H50S";

const { createClient } = supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/* ---------- 1. MOBILE NAVIGATION TOGGLE ---------- */
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", function () {
    const isOpen = navLinks.classList.toggle("show");
    menuToggle.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      navLinks.classList.remove("show");
      menuToggle.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* ---------- 2. ACTIVE NAVIGATION HIGHLIGHT ---------- */
const currentPage = window.location.pathname.split("/").pop() || "index.html";
const allNavLinks = document.querySelectorAll(".nav-links a");

allNavLinks.forEach(function (link) {
  const linkPage = link.getAttribute("href");
  if (linkPage === currentPage) {
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
  } else {
    link.classList.remove("active");
    link.removeAttribute("aria-current");
  }
});

/* ---------- 2b. NAVBAR SCROLL SHADOW ---------- */
const siteHeader = document.querySelector(".site-header");
function checkHeaderScroll() {
  if (!siteHeader) return;
  siteHeader.classList.toggle("scrolled", window.scrollY > 12);
}
checkHeaderScroll();
window.addEventListener("scroll", checkHeaderScroll);

/* ---------- 3. SMOOTH SCROLLING FOR ANCHOR LINKS ---------- */
const anchorLinks = document.querySelectorAll('a[href^="#"]');

anchorLinks.forEach(function (link) {
  link.addEventListener("click", function (event) {
    const targetId = link.getAttribute("href");
    const targetElement = document.querySelector(targetId);

    if (targetElement) {
      event.preventDefault();
      targetElement.scrollIntoView({ behavior: "smooth" });
    }
  });
});

/* ---------- 4. FADE-IN ANIMATION ON SCROLL ---------- */
function checkFadeIn() {
  const fadeElements = document.querySelectorAll(".fade-in");
  const windowHeight = window.innerHeight;

  fadeElements.forEach(function (element) {
    const elementTop = element.getBoundingClientRect().top;
    if (elementTop < windowHeight - 60) {
      element.classList.add("visible");
    }
  });
}

checkFadeIn();
window.addEventListener("scroll", checkFadeIn);

/* ---------- 4b. BUTTON RIPPLE ---------- */
document.querySelectorAll(".btn").forEach(function (btn) {
  btn.addEventListener("click", function (event) {
    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement("span");
    const size = Math.max(rect.width, rect.height);
    ripple.className = "ripple";
    ripple.style.width = ripple.style.height = size + "px";
    ripple.style.left = event.clientX - rect.left - size / 2 + "px";
    ripple.style.top = event.clientY - rect.top - size / 2 + "px";
    btn.appendChild(ripple);
    setTimeout(function () {
      ripple.remove();
    }, 650);
  });
});

/* ---------- 5. BROWSE SKILLS: READ FROM SUPABASE + SEARCH/FILTER ---------- */
const searchInput = document.getElementById("searchInput");
const studentGrid = document.getElementById("studentGrid");
const noResultsMessage = document.getElementById("noResults");
const categoryPills = document.querySelectorAll(".category-pill");
const loadingState = document.getElementById("loadingState");
const loadError = document.getElementById("loadError");

let activeCategory = "all";

// Turns a category/level value like "technology" into a display label "Technology"
function toTitleCase(text) {
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Builds initials (e.g. "Ada Lovelace" -> "AL") for the avatar circle.
function getInitials(name) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  const first = parts[0] ? parts[0][0] : "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

// Renders a handful of animated skeleton cards while the Supabase
// request for students is still in flight.
function renderSkeletons(count) {
  if (!studentGrid) return;
  studentGrid.innerHTML = "";
  for (let i = 0; i < count; i++) {
    const skeleton = document.createElement("div");
    skeleton.className = "skeleton-card";
    skeleton.innerHTML =
      '<div class="skeleton-row">' +
      '<div class="skeleton-circle"></div>' +
      '<div style="flex:1">' +
      '<div class="skeleton-line w-60"></div>' +
      '<div class="skeleton-line w-40" style="margin-bottom:0"></div>' +
      "</div></div>" +
      '<div class="skeleton-line w-full"></div>' +
      '<div class="skeleton-line w-90"></div>' +
      '<div class="skeleton-line w-60" style="margin-bottom:0"></div>';
    studentGrid.appendChild(skeleton);
  }
}

// Builds one <article class="student-card"> using the new premium
// markup (avatar initials, category pill, skill/availability badges,
// contact link). Reads Supabase's snake_case column names exactly
// as before (full_name, skill_name, skill_level, category,
// description, availability, contact_email) — no query changes.
function buildStudentCard(student) {
  const card = document.createElement("article");
  card.className = "student-card fade-in visible";
  card.setAttribute("data-name", (student.full_name || "").toLowerCase());
  card.setAttribute("data-skill", (student.skill_name || "").toLowerCase());
  card.setAttribute("data-category", (student.category || "").toLowerCase());

  const top = document.createElement("div");
  top.className = "student-card-top";

  const avatar = document.createElement("div");
  avatar.className = "avatar-circle";
  avatar.textContent = getInitials(student.full_name);

  const nameWrap = document.createElement("div");
  const name = document.createElement("h3");
  name.textContent = student.full_name;
  const pill = document.createElement("p");
  pill.className = "pill";
  pill.textContent = toTitleCase(student.category);
  nameWrap.append(name, pill);

  top.append(avatar, nameWrap);

  const desc = document.createElement("p");
  desc.className = "desc";
  desc.textContent = student.description;

  const badgeRow = document.createElement("div");
  badgeRow.className = "badge-row";

  const levelBadge = document.createElement("span");
  const level = (student.skill_level || "").toLowerCase();
  levelBadge.className = "badge level-" + level;
  levelBadge.textContent = toTitleCase(student.skill_level) || "Any level";

  const availBadge = document.createElement("span");
  availBadge.className = "badge";
  availBadge.textContent = student.availability;

  badgeRow.append(levelBadge, availBadge);

  const contact = document.createElement("a");
  contact.className = "contact-link";
  contact.href = "mailto:" + student.contact_email;
  contact.textContent = "Contact " + (student.full_name ? student.full_name.split(" ")[0] : "this student");

  card.append(top, desc, badgeRow, contact);
  return card;
}

function buildEmptyState(id, iconPath, title, message) {
  const wrap = document.createElement("div");
  wrap.id = id;
  wrap.className = "empty-state";
  wrap.innerHTML =
    '<div class="empty-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="' +
    iconPath +
    '"/></svg></div>' +
    "<strong>" +
    title +
    "</strong><span>" +
    message +
    "</span>";
  return wrap;
}

// Fetches all students from Supabase and renders them into the grid.
async function fetchAndRenderStudents() {
  if (!studentGrid) return; // only run this on the Browse Skills page

  try {
    if (loadError) loadError.style.display = "none";
    if (noResultsMessage) noResultsMessage.style.display = "none";
    renderSkeletons(6);

    const { data: students, error } = await supabaseClient
      .from("students")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    studentGrid.innerHTML = ""; // clear skeletons

    (students || []).forEach(function (student) {
      studentGrid.appendChild(buildStudentCard(student));
    });

    if (loadingState) loadingState.style.display = "none";

    checkFadeIn();
    filterStudentCards();
  } catch (error) {
    console.error("Failed to load students:", error);
    studentGrid.innerHTML = "";
    if (loadingState) loadingState.style.display = "none";
    if (loadError) loadError.style.display = "block";
  }
}

// Runs both the search box AND the category filter together.
function filterStudentCards() {
  if (!studentGrid) return;

  const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : "";
  const allCards = studentGrid.querySelectorAll(".student-card");
  let visibleCount = 0;

  allCards.forEach(function (card) {
    const name = card.getAttribute("data-name") || "";
    const skill = card.getAttribute("data-skill") || "";
    const category = card.getAttribute("data-category") || "";

    const matchesSearch = name.includes(searchTerm) || skill.includes(searchTerm);
    const matchesCategory = activeCategory === "all" || category === activeCategory;

    if (matchesSearch && matchesCategory) {
      card.style.display = "flex";
      visibleCount++;
    } else {
      card.style.display = "none";
    }
  });

  const hasCards = allCards.length > 0;
  if (noResultsMessage) {
    noResultsMessage.style.display = hasCards && visibleCount === 0 ? "block" : "none";
  }
}

if (searchInput) {
  searchInput.addEventListener("input", filterStudentCards);
}

if (categoryPills.length) {
  categoryPills.forEach(function (pillBtn) {
    pillBtn.addEventListener("click", function () {
      categoryPills.forEach(function (p) {
        p.classList.remove("active");
      });
      pillBtn.classList.add("active");
      activeCategory = pillBtn.getAttribute("data-category") || "all";
      filterStudentCards();
    });
  });
}

// Kick off the initial fetch as soon as the Browse Skills page loads
fetchAndRenderStudents();

/* ---------- 6. FORM VALIDATION HELPER ---------- */
function validateField(inputElement, errorElement, extraCheck) {
  const value = inputElement.value.trim();
  let isValid = value !== "";

  if (isValid && extraCheck) {
    isValid = extraCheck(value);
  }

  if (isValid) {
    errorElement.style.display = "none";
    inputElement.style.borderColor = "var(--border)";
  } else {
    errorElement.style.display = "block";
    inputElement.style.borderColor = "var(--danger)";
  }

  return isValid;
}

function isValidEmail(email) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(email);
}

function showFormError(errorElement, message) {
  if (!errorElement) return;
  errorElement.textContent = message;
  errorElement.style.display = "block";
}

function hideFormError(errorElement) {
  if (!errorElement) return;
  errorElement.style.display = "none";
  errorElement.textContent = "";
}

/* ---------- 6b. LIVE FORM PROGRESS INDICATOR (offer form) ---------- */
function updateOfferProgress() {
  const progressEl = document.getElementById("offerProgress");
  if (!progressEl) return;
  const fields = ["fullName", "skillName", "category", "skillLevel", "description", "availability", "contactEmail"];
  const filled = fields.filter(function (id) {
    const el = document.getElementById(id);
    return el && el.value.trim() !== "";
  }).length;
  const segments = progressEl.querySelectorAll("span");
  const filledSegments = Math.round((filled / fields.length) * segments.length);
  segments.forEach(function (seg, i) {
    seg.classList.toggle("filled", i < filledSegments);
  });
}

["fullName", "skillName", "category", "skillLevel", "description", "availability", "contactEmail"].forEach(function (id) {
  const el = document.getElementById(id);
  if (el) el.addEventListener("input", updateOfferProgress);
  if (el) el.addEventListener("change", updateOfferProgress);
});
updateOfferProgress();

/* ---------- 7. OFFER A SKILL FORM (inserts into Supabase "students") ---------- */
const offerForm = document.getElementById("offerForm");
const successMessage = document.getElementById("successMessage");
const offerSubmitBtn = document.getElementById("offerSubmitBtn");
const offerFormError = document.getElementById("offerFormError");
const offerFormCard = document.getElementById("offerFormCard");

if (offerForm) {
  offerForm.addEventListener("submit", async function (event) {
    event.preventDefault(); // stop the page from refreshing
    hideFormError(offerFormError);

    const fullName = document.getElementById("fullName");
    const skillName = document.getElementById("skillName");
    const category = document.getElementById("category");
    const skillLevel = document.getElementById("skillLevel");
    const description = document.getElementById("description");
    const availability = document.getElementById("availability");
    const contactEmail = document.getElementById("contactEmail");

    const isNameValid = validateField(fullName, document.getElementById("fullNameError"));
    const isSkillValid = validateField(skillName, document.getElementById("skillNameError"));
    const isCategoryValid = validateField(category, document.getElementById("categoryError"));
    const isLevelValid = validateField(skillLevel, document.getElementById("skillLevelError"));
    const isDescValid = validateField(description, document.getElementById("descriptionError"));
    const isAvailValid = validateField(availability, document.getElementById("availabilityError"));
    const isEmailValid = validateField(
      contactEmail,
      document.getElementById("contactEmailError"),
      isValidEmail
    );

    const formIsValid =
      isNameValid &&
      isSkillValid &&
      isCategoryValid &&
      isLevelValid &&
      isDescValid &&
      isAvailValid &&
      isEmailValid;

    if (!formIsValid) {
      successMessage.style.display = "none";
      return;
    }

    offerSubmitBtn.disabled = true;
    offerSubmitBtn.textContent = "Submitting...";

    try {
      const { error } = await supabaseClient.from("students").insert([
        {
          full_name: fullName.value.trim(),
          skill_name: skillName.value.trim(),
          category: category.value,
          skill_level: skillLevel.value,
          description: description.value.trim(),
          availability: availability.value.trim(),
          contact_email: contactEmail.value.trim(),
        },
      ]);

      if (error) {
        throw new Error(error.message);
      }

      // Only show success AFTER Supabase confirms it saved the data
      if (offerFormCard) offerFormCard.style.display = "none";
      successMessage.style.display = "block";
      offerForm.reset();
      updateOfferProgress();
      successMessage.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (error) {
      console.error("Failed to submit skill:", error);
      showFormError(
        offerFormError,
        error.message === "Failed to fetch"
          ? "Can't reach the server. Please check your connection and try again."
          : error.message
      );
    } finally {
      offerSubmitBtn.disabled = false;
      offerSubmitBtn.textContent = "Submit skill";
    }
  });
}

const offerAnotherBtn = document.getElementById("offerAnotherBtn");
if (offerAnotherBtn) {
  offerAnotherBtn.addEventListener("click", function () {
    successMessage.style.display = "none";
    if (offerFormCard) offerFormCard.style.display = "block";
  });
}

/* ---------- 8. CONTACT FORM (inserts into Supabase "contacts") ---------- */
const contactForm = document.getElementById("contactForm");
const contactSuccessMessage = document.getElementById("contactSuccessMessage");
const contactSubmitBtn = document.getElementById("contactSubmitBtn");
const contactFormError = document.getElementById("contactFormError");
const contactFormCard = document.getElementById("contactFormCard");

if (contactForm) {
  contactForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    hideFormError(contactFormError);

    const contactName = document.getElementById("contactName");
    const contactEmailField = document.getElementById("contactEmailField");
    const contactMessage = document.getElementById("contactMessage");

    const isNameValid = validateField(contactName, document.getElementById("contactNameError"));
    const isEmailValid = validateField(
      contactEmailField,
      document.getElementById("contactEmailFieldError"),
      isValidEmail
    );
    const isMessageValid = validateField(contactMessage, document.getElementById("contactMessageError"));

    const formIsValid = isNameValid && isEmailValid && isMessageValid;

    if (!formIsValid) {
      contactSuccessMessage.style.display = "none";
      return;
    }

    contactSubmitBtn.disabled = true;
    contactSubmitBtn.textContent = "Sending...";

    try {
      const { error } = await supabaseClient.from("contacts").insert([
        {
          name: contactName.value.trim(),
          email: contactEmailField.value.trim(),
          message: contactMessage.value.trim(),
        },
      ]);

      if (error) {
        throw new Error(error.message);
      }

      if (contactFormCard) contactFormCard.style.display = "none";
      contactSuccessMessage.style.display = "block";
      contactForm.reset();
      contactSuccessMessage.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (error) {
      console.error("Failed to send message:", error);
      showFormError(
        contactFormError,
        error.message === "Failed to fetch"
          ? "Can't reach the server. Please check your connection and try again."
          : error.message
      );
    } finally {
      contactSubmitBtn.disabled = false;
      contactSubmitBtn.textContent = "Send message";
    }
  });
}

const contactAnotherBtn = document.getElementById("contactAnotherBtn");
if (contactAnotherBtn) {
  contactAnotherBtn.addEventListener("click", function () {
    contactSuccessMessage.style.display = "none";
    if (contactFormCard) contactFormCard.style.display = "block";
  });
}
