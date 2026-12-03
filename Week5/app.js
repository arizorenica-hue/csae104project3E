
/* ==========================================
   STNHS CAMPUS PORTAL - COMPLETE JAVASCRIPT
========================================== */

/* ==========================================
   1. FAST SPLASH SCREEN
========================================== */

const splash = document.getElementById("splash");

function hideSplash() {
    if (!splash) return;

    // Start hiding after 500 milliseconds.
    setTimeout(() => {
        splash.classList.add("is-leaving");
        document.body.classList.remove("splash-active");

        setTimeout(() => {
            splash.style.display = "none";
        }, 300);
    }, 500);
}

hideSplash();

/* ==========================================
   2. HELPER FUNCTIONS
========================================== */

const getElement = (id) => document.getElementById(id);

function readStorage(key, fallback) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch (error) {
        console.error("Storage error:", error);
        return fallback;
    }
}

function saveStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error("Unable to save data:", error);
        showToast("Unable to save data.");
    }
}

/* ==========================================
   3. TOAST MESSAGE
========================================== */

const toast = getElement("campusToast");
let toastTimer;

function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

/* ==========================================
   4. ANNOUNCEMENTS
========================================== */

const defaultNotices = [
    {
        id: 1,
        title: "STNHS School Announcements",
        message: "Check this board for the latest notices and updates from Santo Tomas National High School."
    },
    {
        id: 2,
        title: "Academic Reminders",
        message: "Keep track of school requirements and important dates shared by STNHS."
    },
    {
        id: 3,
        title: "Student Activities",
        message: "Watch for announcements about activities and opportunities for STNHS learners."
    },
    {
        id: 4,
        title: "School Community Updates",
        message: "Find updates for students, families, and staff in the STNHS Campus Portal."
    }
];

const noticeList = getElement("noticeList");
const noticeForm = getElement("noticeForm");
const searchInput = getElement("search");

const savedNotices = readStorage("stnhsNotices", null);

let notices = Array.isArray(savedNotices)
    ? savedNotices
    : defaultNotices.map(notice => ({
        ...notice,
        date: new Date().toLocaleDateString()
    }));

function renderNotices(searchTerm = "") {
    if (!noticeList) return;

    noticeList.innerHTML = "";

    const filteredNotices = notices.filter(notice => {
        const title = String(notice.title || "").toLowerCase();
        const message = String(notice.message || "").toLowerCase();

        return title.includes(searchTerm.toLowerCase()) ||
               message.includes(searchTerm.toLowerCase());
    });

    if (filteredNotices.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-message";
        empty.textContent = "No announcements found.";
        noticeList.appendChild(empty);
        return;
    }

    filteredNotices.forEach(notice => {
        const card = document.createElement("article");
        card.className = "image-box";

        const info = document.createElement("div");
        info.className = "notice-info";

        const heading = document.createElement("h3");
        heading.textContent = notice.title;

        const paragraph = document.createElement("p");
        paragraph.textContent = notice.message;

        const date = document.createElement("small");
        date.className = "notice-date";
        date.textContent = "Posted: " + (notice.date || "School announcement");

        info.append(heading, paragraph, date);
        card.appendChild(info);
        noticeList.appendChild(card);
    });
}

renderNotices();

searchInput?.addEventListener("input", () => {
    renderNotices(searchInput.value.trim());
});

noticeForm?.addEventListener("submit", event => {
    event.preventDefault();

    const title = getElement("title").value.trim();
    const message = getElement("message").value.trim();

    if (!title || !message) {
        showToast("Please complete the form.");
        return;
    }

    notices.unshift({
        id: Date.now(),
        title,
        message,
        date: new Date().toLocaleString()
    });

    saveStorage("stnhsNotices", notices);

    noticeForm.reset();

    renderNotices(searchInput?.value.trim() || "");

    showToast("Announcement posted successfully!");
});

/* ==========================================
   5. CAROUSEL
========================================== */

const slides = document.querySelectorAll(".carousel-slide");
const indicators = document.querySelectorAll(".carousel-indicator");

const previousButton = document.querySelector(".carousel-previous");
const nextButton = document.querySelector(".carousel-next");

let currentSlide = 0;
let carouselTimer;

function showSlide(index) {
    if (!slides.length) return;

    currentSlide = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
        slide.classList.toggle("is-active", i === currentSlide);
    });

    indicators.forEach((indicator, i) => {
        indicator.classList.toggle("is-active", i === currentSlide);
    });
}

function startCarousel() {
    clearInterval(carouselTimer);

    if (slides.length > 1) {
        carouselTimer = setInterval(() => {
            showSlide(currentSlide + 1);
        }, 5000);
    }
}

function changeSlide(index) {
    showSlide(index);
    startCarousel();
}

previousButton?.addEventListener("click", () => {
    changeSlide(currentSlide - 1);
});

nextButton?.addEventListener("click", () => {
    changeSlide(currentSlide + 1);
});

indicators.forEach((indicator, index) => {
    indicator.addEventListener("click", () => {
        changeSlide(index);
    });
});

showSlide(0);
startCarousel();

/* ==========================================
   6. DARK MODE / LIGHT MODE
========================================== */

const themeToggle = getElement("themeToggle");

if (localStorage.getItem("stnhsTheme") === "dark") {
    document.body.classList.add("dark-mode");
}

function updateThemeButton() {
    if (!themeToggle) return;

    const darkMode = document.body.classList.contains("dark-mode");

    themeToggle.textContent = darkMode ? "☀️" : "🌙";

    themeToggle.setAttribute(
        "aria-label",
        darkMode ? "Switch to light mode" : "Switch to dark mode"
    );
}

updateThemeButton();

themeToggle?.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");

    const darkMode = document.body.classList.contains("dark-mode");

    localStorage.setItem(
        "stnhsTheme",
        darkMode ? "dark" : "light"
    );

    updateThemeButton();

    showToast(
        darkMode ? "Dark mode enabled." : "Light mode enabled."
    );
});

/* ==========================================
   7. LOGIN AND SIGNUP
========================================== */

const loginModal = getElement("loginModal");
const loginLink = getElement("loginLink");
const closeLogin = getElement("closeLogin");

const loginView = getElement("loginView");
const signupView = getElement("signupView");

const loginForm = getElement("loginForm");
const signupForm = getElement("signupForm");

const loginMessage = getElement("loginMessage");
const signupMessage = getElement("signupMessage");

const showSignup = getElement("showSignup");
const backToLogin = getElement("backToLogin");

const showPassword = getElement("showPassword");
const loginPassword = getElement("loginPassword");

const userStatus = getElement("userStatus");
const logoutButton = getElement("logoutButton");

function openLogin() {
    if (!loginModal) return;

    loginModal.classList.add("active");
    loginModal.setAttribute("aria-hidden", "false");

    showLoginView();
    getElement("loginEmail")?.focus();
}

function closeLoginModal() {
    if (!loginModal) return;

    loginModal.classList.remove("active");
    loginModal.setAttribute("aria-hidden", "true");
}

function showLoginView() {
    if (loginView) loginView.hidden = false;
    if (signupView) signupView.hidden = true;

    if (loginMessage) {
        loginMessage.textContent = "";
        loginMessage.className = "login-message";
    }
}

function showSignupView() {
    if (loginView) loginView.hidden = true;
    if (signupView) signupView.hidden = false;

    if (signupMessage) {
        signupMessage.textContent = "";
        signupMessage.className = "login-message";
    }
}

loginLink?.addEventListener("click", event => {
    event.preventDefault();
    openLogin();
});

closeLogin?.addEventListener("click", closeLoginModal);

showSignup?.addEventListener("click", showSignupView);

backToLogin?.addEventListener("click", showLoginView);

loginModal?.addEventListener("click", event => {
    if (event.target === loginModal) {
        closeLoginModal();
    }
});

document.addEventListener("keydown", event => {
    if (
        event.key === "Escape" &&
        loginModal?.classList.contains("active")
    ) {
        closeLoginModal();
    }
});

/* ==========================================
   8. SHOW / HIDE PASSWORD
========================================== */

showPassword?.addEventListener("click", () => {
    if (!loginPassword) return;

    const isPassword = loginPassword.type === "password";

    loginPassword.type = isPassword ? "text" : "password";

    showPassword.textContent = isPassword ? "Hide" : "Show";
});

/* ==========================================
   9. ACCOUNTS
========================================== */

const demoAccount = {
    name: "STNHS Student",
    email: "student@campus.edu",
    password: "campus123"
};

let accounts = readStorage("stnhsAccounts", []);

if (!Array.isArray(accounts)) {
    accounts = [];
}

function setMessage(element, message, type) {
    if (!element) return;

    element.textContent = message;
    element.className = "login-message " + type;
}

/* ==========================================
   10. SIGN UP
========================================== */

signupForm?.addEventListener("submit", event => {
    event.preventDefault();

    const name = getElement("signupName").value.trim();
    const email = getElement("signupEmail").value.trim().toLowerCase();
    const password = getElement("signupPassword").value;
    const confirmPassword = getElement("signupConfirmPassword").value;

    if (!name || !email || !password || !confirmPassword) {
        setMessage(signupMessage, "Please fill in all fields.", "error");
        return;
    }

    if (password.length < 8) {
        setMessage(
            signupMessage,
            "Password must have at least 8 characters.",
            "error"
        );
        return;
    }

    if (password !== confirmPassword) {
        setMessage(
            signupMessage,
            "Passwords do not match.",
            "error"
        );
        return;
    }

    const alreadyExists =
        email === demoAccount.email ||
        accounts.some(account => account.email === email);

    if (alreadyExists) {
        setMessage(
            signupMessage,
            "This email is already registered.",
            "error"
        );
        return;
    }

    accounts.push({
        name,
        email,
        password
    });

    saveStorage("stnhsAccounts", accounts);

    signupForm.reset();

    setMessage(
        signupMessage,
        "Account created successfully! You can now log in.",
        "success"
    );

    setTimeout(() => {
        showLoginView();

        const emailInput = getElement("loginEmail");

        if (emailInput) {
            emailInput.value = email;
        }

        showToast("Account created successfully!");
    }, 1000);
});

/* ==========================================
   11. LOGIN
========================================== */

function loginUser(name, email) {
    const user = { name, email };

    saveStorage("stnhsSession", user);

    updateUserStatus(user);
    closeLoginModal();

    loginForm?.reset();

    if (loginMessage) {
        loginMessage.textContent = "";
    }

    showToast("Welcome to the STNHS Campus Portal!");
}

loginForm?.addEventListener("submit", event => {
    event.preventDefault();

    const email = getElement("loginEmail").value.trim().toLowerCase();
    const password = getElement("loginPassword").value;

    if (!email || !password) {
        setMessage(
            loginMessage,
            "Enter your email and password.",
            "error"
        );
        return;
    }

    if (
        email === demoAccount.email &&
        password === demoAccount.password
    ) {
        loginUser(demoAccount.name, demoAccount.email);
        return;
    }

    const account = accounts.find(item => {
        return item.email === email && item.password === password;
    });

    if (account) {
        loginUser(account.name, account.email);
    } else {
        setMessage(
            loginMessage,
            "Incorrect email or password.",
            "error"
        );
    }
});

/* ==========================================
   12. USER STATUS AND LOGOUT
========================================== */

function updateUserStatus(user) {
    if (userStatus) {
        userStatus.textContent = user ? user.name : "Guest";
    }

    if (logoutButton) {
        logoutButton.hidden = !user;
    }

    if (loginLink) {
        loginLink.textContent = user ? "ACCOUNT" : "LOG IN";
    }
}

const savedSession = readStorage("stnhsSession", null);

updateUserStatus(
    savedSession && savedSession.name ? savedSession : null
);

logoutButton?.addEventListener("click", () => {
    localStorage.removeItem("stnhsSession");

    updateUserStatus(null);
    closeLoginModal();

    showToast("You have logged out.");
});

/* ==========================================
   13. WEBSITE READY
========================================== */

console.log("STNHS Campus Portal is ready!");
