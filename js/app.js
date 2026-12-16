
/* =========================================
   LA MIA DIMORA NATURALE
   AUTENTICAZIONE, CALENDARIO E ADMIN
========================================= */

/* 1. CONFIGURAZIONE */

const TIME_ZONE = "Europe/Rome";
const YEAR = 2026;
const MONTH = 12;
const STORAGE_BUCKET = "calendario-files";

/* 2. ELEMENTI HTML */

const loginScreen = document.getElementById("login-screen");
const loginForm = document.getElementById("login-form");
const loginUsername = document.getElementById("login-username");
const loginPassword = document.getElementById("login-password");
const loginError = document.getElementById("login-error");
const loginButton = document.getElementById("login-button");
const loginButtonText = document.querySelector(".login-button-text");
const loginSpinner = document.querySelector(".login-spinner");
const togglePassword = document.getElementById("toggle-password");

const welcomeScreen = document.getElementById("welcome-screen");
const calendarScreen = document.getElementById("calendar-screen");
const adminScreen = document.getElementById("admin-screen");

const enterButton = document.getElementById("enter-calendar");
const logoutButton = document.getElementById("logout-button");

const accountUsername = document.getElementById("account-username");
const accountRole = document.getElementById("account-role");

const calendarGrid = document.getElementById("calendar-grid");
const christmasCountdown = document.getElementById("christmas-countdown");
const nextCountdown = document.getElementById("next-countdown");

const modal = document.getElementById("surprise-modal");
const closeModalButton = document.getElementById("close-modal");
const modalDay = document.getElementById("modal-day");
const modalTitle = document.getElementById("modal-title");
const modalContentArea = document.getElementById("modal-content-area");

/* Elementi amministratore */

const openAdminButton = document.getElementById("open-admin");
const backToCalendarButton = document.getElementById("back-to-calendar");
const adminSurpriseGrid = document.getElementById("admin-surprise-grid");
const addSurpriseButton = document.getElementById("add-surprise");

const adminEditorModal = document.getElementById("admin-editor-modal");
const closeAdminEditorButton = document.getElementById("close-admin-editor");
const surpriseForm = document.getElementById("surprise-form");

const surpriseIdInput = document.getElementById("surprise-id");
const surpriseDayInput = document.getElementById("surprise-day");
const surpriseTitleInput = document.getElementById("surprise-title");
const surpriseContentInput = document.getElementById("surprise-content");
const surpriseFileInput = document.getElementById("surprise-file");
const selectedFileName = document.getElementById("selected-file-name");
const surpriseUrlInput = document.getElementById("surprise-url");

const deleteSurpriseButton = document.getElementById("delete-surprise");
const saveSurpriseButton = document.getElementById("save-surprise");
const previewSurpriseButton = document.getElementById("preview-surprise");
const adminEditorMessage = document.getElementById("admin-editor-message");

/* 3. STATO */

let currentUser = null;
let currentProfile = null;
let currentOpenDay = null;
let lastAvailableDay = null;

let databaseSurprises = [];
let editingSurprise = null;
let previewObjectUrl = null;

/* 4. SCHERMATE */

function showOnlyScreen(screen) {
    loginScreen.classList.add("hidden");
    welcomeScreen.classList.add("hidden");
    calendarScreen.classList.add("hidden");

    if (adminScreen) {
        adminScreen.classList.add("hidden");
    }

    screen.classList.remove("hidden");
}

function showLogin() {
    currentUser = null;
    currentProfile = null;

    closeModal();
    closeAdminEditor();

    showOnlyScreen(loginScreen);
    loginForm.reset();
    hideLoginError();
    setLoginLoading(false);
}

function showWelcome(profile) {
    currentProfile = profile;

    accountUsername.textContent = profile.username;
    accountRole.textContent =
        profile.role === "admin" ? "Amministratore" : "Visualizzatore";

    openAdminButton.classList.toggle(
        "hidden",
        profile.role !== "admin"
    );

    showOnlyScreen(welcomeScreen);
}

/* 5. MESSAGGI LOGIN */

function showLoginError(message) {
    loginError.textContent = message;
    loginError.classList.remove("hidden");
}

function hideLoginError() {
    loginError.textContent = "";
    loginError.classList.add("hidden");
}

function setLoginLoading(loading) {
    loginButton.disabled = loading;

    loginButtonText.textContent = loading
        ? "Accesso in corso..."
        : "Accedi";

    loginSpinner.classList.toggle("hidden", !loading);
}

/* 6. PROFILO SUPABASE */

async function getUserProfile(user) {
    const { data, error } = await window.supabaseClient
        .from("profiles")
        .select("username, role")
        .eq("user_id", user.id)
        .single();

    if (error) {
        console.error("Errore recupero profilo:", error);
        throw new Error("Impossibile recuperare il profilo utente.");
    }

    if (!data || !["admin", "viewer"].includes(data.role)) {
        throw new Error("Profilo utente non valido.");
    }

    return data;
}

/* 7. CARICAMENTO SORPRESE */

async function loadDatabaseSurprises() {
    const { data, error } = await window.supabaseClient
        .from("surprises")
        .select("*")
        .order("day", { ascending: true });

    if (error) {
        console.error("Errore caricamento sorprese:", error);
        throw new Error("Impossibile caricare le sorprese.");
    }

    databaseSurprises = data || [];
    return databaseSurprises;
}

function getStaticSurprises() {
    return typeof surprises !== "undefined" ? surprises : [];
}

function getSurpriseForDay(day) {
    const databaseSurprise = databaseSurprises.find(
        item => Number(item.day) === Number(day)
    );

    if (databaseSurprise) {
        return {
            ...databaseSurprise,
            icon: "🎁",
            src: null,
            url: databaseSurprise.external_url || null
        };
    }

    return getStaticSurprises().find(
        item => Number(item.day) === Number(day)
    );
}

/* 8. LOGIN */

loginForm.addEventListener("submit", async event => {
    event.preventDefault();

    hideLoginError();
    setLoginLoading(true);

    const username = loginUsername.value.trim();
    const password = loginPassword.value;

    try {
        const user = await loginWithUsername(username, password);

        if (!user || !user.id) {
            throw new Error("Accesso non riuscito.");
        }

        const profile = await getUserProfile(user);

        currentUser = user;
        currentProfile = profile;

        await loadDatabaseSurprises();

        loginPassword.value = "";
        showWelcome(profile);

    } catch (error) {
        console.error("Errore login:", error);

        showLoginError(
            error.message === "Credenziali non valide."
                ? "Nome utente o password non corretti."
                : error.message || "Si è verificato un errore. Riprova."
        );

    } finally {
        setLoginLoading(false);
    }
});

/* 9. MOSTRA / NASCONDI PASSWORD */

togglePassword.addEventListener("click", () => {
    const isPassword = loginPassword.type === "password";

    loginPassword.type = isPassword ? "text" : "password";

    togglePassword.setAttribute(
        "aria-label",
        isPassword ? "Nascondi password" : "Mostra password"
    );
});

/* 10. RIPRISTINO SESSIONE */

async function restoreSession() {
    showOnlyScreen(loginScreen);

    try {
        const { data, error } =
            await window.supabaseClient.auth.getSession();

        if (error) throw error;

        if (!data.session) {
            showLogin();
            return;
        }

        const { data: userData, error: userError } =
            await window.supabaseClient.auth.getUser();

        if (userError || !userData.user) {
            await window.supabaseClient.auth.signOut({
                scope: "local"
            });

            showLogin();
            return;
        }

        const profile = await getUserProfile(userData.user);

        currentUser = userData.user;
        currentProfile = profile;

        await loadDatabaseSurprises();
        showWelcome(profile);

    } catch (error) {
        console.error("Errore ripristino sessione:", error);

        await window.supabaseClient.auth.signOut({
            scope: "local"
        });

        showLogin();
    }
}

/* 11. LOGOUT */

logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;

    try {
        const { error } = await window.supabaseClient.auth.signOut({
            scope: "local"
        });

        if (error) throw error;

        showLogin();

    } catch (error) {
        console.error("Errore logout:", error);
        alert("Non è stato possibile uscire dall'account.");

    } finally {
        logoutButton.disabled = false;
    }
});

/* 12. DATA E ORA ITALIANA */

function getItalianDate() {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: TIME_ZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const values = {};

    parts.forEach(part => {
        values[part.type] = part.value;
    });

    return {
        year: Number(values.year),
        month: Number(values.month),
        day: Number(values.day)
    };
}

function getItalianTimestamp(
    year,
    month,
    day,
    hours = 0,
    minutes = 0,
    seconds = 0
) {
    const target = Date.UTC(
        year,
        month - 1,
        day,
        hours,
        minutes,
        seconds
    );

    let guess = target;

    for (let i = 0; i < 3; i++) {
        const parts = new Intl.DateTimeFormat("en-GB", {
            timeZone: TIME_ZONE,
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hourCycle: "h23"
        }).formatToParts(new Date(guess));

        const values = {};

        parts.forEach(part => {
            values[part.type] = Number(part.value);
        });

        const represented = Date.UTC(
            values.year,
            values.month - 1,
            values.day,
            values.hour,
            values.minute,
            values.second
        );

        guess += target - represented;
    }

    return guess;
}

/* 13. GIORNO DISPONIBILE */

function getAvailableDay() {
    const date = getItalianDate();

    if (date.year < YEAR) return 0;
    if (date.year > YEAR) return 24;
    if (date.month < MONTH) return 0;
    if (date.month > MONTH) return 24;

    // MODALITÀ TEST: modificare il numero in base al giorno che si vuole sbloccare.
    return 17;

    // Per la modalità normale, sostituire la riga precedente con:
    // return Math.min(24, Math.max(0, date.day));
}

/* 14. GENERAZIONE CALENDARIO */

const decorations = [
    "✦", "❄", "🎁", "✧",
    "★", "❅", "♧", "✦",
    "❄", "🎀", "✧", "★",
    "🎄", "❅", "✦", "❄",
    "🎁", "★", "✧", "🎀",
    "❄", "♧", "✦", "⭐"
];

function createCalendar() {
    calendarGrid.innerHTML = "";

    const availableDay = getAvailableDay();
    const date = getItalianDate();

    for (let day = 1; day <= 24; day++) {
        const button = document.createElement("button");

        button.className = "calendar-day";
        button.type = "button";

        const isAvailable = day <= availableDay;

        const isToday =
            date.year === YEAR &&
            date.month === MONTH &&
            date.day === day;

        const isOpened =
            localStorage.getItem(`opened-day-${day}`) === "true";

        button.classList.add(
            isAvailable ? "available" : "locked"
        );

        if (isOpened && isAvailable) {
            button.classList.add("opened");
        }
        if (isToday) button.classList.add("today");

        const number = document.createElement("span");
        number.className = "day-number";
        number.textContent = day;

        const decoration = document.createElement("span");
        decoration.className = "day-decoration";
        decoration.textContent = decorations[day - 1];

        button.append(number, decoration);

        button.setAttribute(
            "aria-label",
            isAvailable
                ? `Apri la sorpresa del ${day} dicembre`
                : `Sorpresa del ${day} dicembre bloccata`
        );

        button.addEventListener("click", () => {
            if (day > getAvailableDay()) {
                showLockedMessage(day);
                return;
            }

            openSurprise(day);
        });

        calendarGrid.appendChild(button);
    }
}

/* 15. MESSAGGIO CASELLE BLOCCATE */

function showLockedMessage(day) {
    modalDay.textContent = `DICEMBRE ${YEAR}`;
    modalTitle.textContent = "Ancora un po' di pazienza!";

    modalContentArea.innerHTML = "";

    const icon = document.createElement("div");
    icon.textContent = "🔒";
    icon.style.fontSize = "45px";
    icon.style.marginBottom = "15px";

    const firstText = document.createElement("p");
    firstText.textContent =
        `La sorpresa del ${day} dicembre non è ancora pronta!`;

    const secondText = document.createElement("p");
    secondText.textContent =
        "Torna il giorno giusto per scoprirla.";

    secondText.style.marginTop = "12px";
    secondText.style.color = "#a8323e";

    modalContentArea.append(icon, firstText, secondText);
    modal.classList.remove("hidden");
}

/* 16. SUONO APERTURA */

function playOpenSound() {
    try {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return;

        const context = new AudioContextClass();
        const oscillator = context.createOscillator();
        const gain = context.createGain();

        oscillator.type = "sine";

        oscillator.frequency.setValueAtTime(660, context.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(
            990,
            context.currentTime + 0.12
        );

        gain.gain.setValueAtTime(0.0001, context.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.12,
            context.currentTime + 0.02
        );
        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            context.currentTime + 0.3
        );

        oscillator.connect(gain);
        gain.connect(context.destination);

        oscillator.start();
        oscillator.stop(context.currentTime + 0.3);

        oscillator.onended = () => context.close();

    } catch (error) {
        console.warn("Audio non disponibile:", error);
    }
}

/* 17. URL FILE PRIVATI */

async function getSignedFileUrl(filePath) {
    const { data, error } = await window.supabaseClient
        .storage
        .from(STORAGE_BUCKET)
        .createSignedUrl(filePath, 3600);

    if (error) {
        console.error("Errore apertura file:", error);
        throw new Error("Non è stato possibile aprire questo allegato.");
    }

    return data.signedUrl;
}

/* 18. CONTENUTO MULTIMEDIALE */

function addFileToModal(type, url, title) {
    if (!url) return;

    if (type === "image") {
        const image = document.createElement("img");

        image.src = url;
        image.alt = title;
        image.loading = "lazy";

        modalContentArea.appendChild(image);
        return;
    }

    if (type === "video") {
        const video = document.createElement("video");

        video.src = url;
        video.controls = true;
        video.playsInline = true;

        modalContentArea.appendChild(video);
        return;
    }

    if (type === "audio" || type === "song") {
        const audio = document.createElement("audio");

        audio.src = url;
        audio.controls = true;

        modalContentArea.appendChild(audio);
        return;
    }

    const link = document.createElement("a");

    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Apri o scarica il file →";

    link.style.display = "inline-block";
    link.style.marginTop = "20px";
    link.style.padding = "12px 22px";
    link.style.background = "#a8323e";
    link.style.color = "#ffffff";
    link.style.borderRadius = "30px";
    link.style.textDecoration = "none";

    modalContentArea.appendChild(link);
}

/* 19. CIFRARIO DEL 17 DICEMBRE */

function normalizeCipherText(value) {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
}

function renderCipherGame() {
    const cipherMessage =
        "PDPPD, VHL OD PLD OXFH QHO EXLR, DQFKH TXDQGR LO PRQGR H LQ WHPSHVWD. H VH DGHVVR KDL ELVRJQR GL PH, VDSSL FKH LR FL VDUR SHU WH.";

    const correctAnswer =
        "Mamma, sei la mia luce nel buio, anche quando il mondo è in tempesta. E se adesso hai bisogno di me, sappi che io ci sarò per te.";

    const container = document.createElement("div");
    container.className = "cipher-container";

    const letter = document.createElement("div");
    letter.className = "cipher-letter";

    const label = document.createElement("p");
    label.className = "cipher-letter-label";
    label.textContent = "UNA LETTERA PER TE";

    const message = document.createElement("p");
    message.className = "cipher-text";
    message.textContent = cipherMessage;

    const hint = document.createElement("p");
    hint.className = "cipher-hint";
    hint.textContent =
        "Indizio: ogni lettera è stata spostata di 3 posizioni in avanti nell'alfabeto.";

    letter.append(label, message, hint);

    const input = document.createElement("textarea");
    input.className = "cipher-input";
    input.placeholder = "Scrivi qui il messaggio decifrato...";
    input.rows = 5;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "cipher-button";
    button.textContent = "Decifra la lettera";

    const feedback = document.createElement("p");
    feedback.className = "cipher-feedback";

    button.addEventListener("click", () => {
        if (
            normalizeCipherText(input.value) ===
            normalizeCipherText(correctAnswer)
        ) {
            renderCipherSuccess();
        } else {
            feedback.textContent =
                "Non è ancora la soluzione corretta. Riprova!";
        }
    });

    container.append(letter, input, button, feedback);
    modalContentArea.appendChild(container);
}

function renderCipherSuccess() {
    modalContentArea.innerHTML = "";

    const container = document.createElement("div");
    container.className = "cipher-success";

    const title = document.createElement("h2");
    title.textContent = "Hai decifrato la lettera! ❤️";

    const dedication = document.createElement("p");
    dedication.className = "cipher-dedication";
    dedication.textContent =
        "Non so cosa mi riserverà il futuro, quanti posti visiterò o quante strade percorrerò. Ma so che, ovunque andrò, porterò sempre con me un pezzo di te. Perché, prima ancora di essere un posto, casa è una persona. E per me, quella persona sei tu.";

    container.append(title, dedication);
    modalContentArea.appendChild(container);
}

/* 20. APERTURA SORPRESA */

async function openSurprise(day) {
    currentOpenDay = day;

    localStorage.setItem(`opened-day-${day}`, "true");

    modalDay.textContent = `${day} DICEMBRE ${YEAR}`;
    modalContentArea.innerHTML = "";

    /* Il giorno 17 mostra direttamente il cifrario. */

    if (day === 17) {
        modalTitle.textContent = "Una lettera per te";

        renderCipherGame();

        modal.classList.remove("hidden");
        playOpenSound();
        createCalendar();

        return;
    }

    /* Apertura normale delle altre sorprese. */

    const surprise = getSurpriseForDay(day);

    if (!surprise) {
        alert("Questa sorpresa non è ancora stata creata.");
        return;
    }

    modalTitle.textContent = surprise.title || "Una sorpresa per te";

    const icon = document.createElement("div");
    icon.textContent = surprise.icon || "🎁";
    icon.style.fontSize = "48px";
    icon.style.marginBottom = "15px";

    modalContentArea.appendChild(icon);

    const description = document.createElement("p");
    description.textContent = surprise.content || "";

    modalContentArea.appendChild(description);

    try {
        if (surprise.file_path) {
            const signedUrl = await getSignedFileUrl(surprise.file_path);

            addFileToModal(
                surprise.type,
                signedUrl,
                surprise.title
            );

        } else if (surprise.src) {
            addFileToModal(
                surprise.type,
                surprise.src,
                surprise.title
            );
        }

    } catch (error) {
        const errorText = document.createElement("p");
        errorText.textContent = error.message;
        errorText.style.color = "#a8323e";

        modalContentArea.appendChild(errorText);
    }

    const externalUrl = surprise.external_url || surprise.url;

    if (externalUrl) {
        const link = document.createElement("a");

        link.href = externalUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Apri il collegamento →";
        link.style.display = "inline-block";
        link.style.marginTop = "20px";

        modalContentArea.appendChild(link);
    }

    modal.classList.remove("hidden");

    playOpenSound();
    createCalendar();
}

/* 21. ANTEPRIMA SORPRESA */

async function previewSurprise() {
    if (!isAdmin()) return;

    const day = Number(surpriseDayInput.value);
    const title = surpriseTitleInput.value.trim();
    const content = surpriseContentInput.value.trim();
    const externalUrl = surpriseUrlInput.value.trim();
    const file = surpriseFileInput.files[0];

    if (!title) {
        showAdminMessage(
            "Inserisci un titolo prima di visualizzare l'anteprima.",
            true
        );
        return;
    }

    modalDay.textContent = `${day} DICEMBRE ${YEAR}`;
    modalTitle.textContent = title;
    modalContentArea.innerHTML = "";

    /* Anteprima speciale del giorno 17. */

    if (day === 17) {
        renderCipherGame();
        modal.classList.remove("hidden");
        playOpenSound();
        return;
    }

    const icon = document.createElement("div");
    icon.textContent = "🎁";
    icon.style.fontSize = "48px";
    icon.style.marginBottom = "15px";

    modalContentArea.appendChild(icon);

    const description = document.createElement("p");
    description.textContent = content;

    modalContentArea.appendChild(description);

    try {
        if (file) {
            if (previewObjectUrl) {
                URL.revokeObjectURL(previewObjectUrl);
            }

            previewObjectUrl = URL.createObjectURL(file);

            addFileToModal(
                getFileType(file),
                previewObjectUrl,
                title
            );

        } else if (editingSurprise?.file_path) {
            const signedUrl = await getSignedFileUrl(
                editingSurprise.file_path
            );

            addFileToModal(
                editingSurprise.type,
                signedUrl,
                title
            );
        }

    } catch (error) {
        showAdminMessage(error.message, true);
        return;
    }

    if (externalUrl) {
        const link = document.createElement("a");

        link.href = externalUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Apri il collegamento →";
        link.style.display = "inline-block";
        link.style.marginTop = "20px";

        modalContentArea.appendChild(link);
    }

    modal.classList.remove("hidden");
}

previewSurpriseButton.addEventListener("click", previewSurprise);

/* 22. CHIUSURA MODAL */

function closeModal() {
    modal.classList.add("hidden");
    currentOpenDay = null;

    modalContentArea.querySelectorAll("video, audio").forEach(media => {
        media.pause();
    });

    if (previewObjectUrl) {
        URL.revokeObjectURL(previewObjectUrl);
        previewObjectUrl = null;
    }
}

closeModalButton.addEventListener("click", closeModal);

modal.querySelector(".modal-backdrop")
    .addEventListener("click", closeModal);

/* 23. PANNELLO AMMINISTRATORE */

function isAdmin() {
    return currentProfile?.role === "admin";
}

openAdminButton.addEventListener("click", async () => {
    if (!isAdmin()) return;

    try {
        await loadDatabaseSurprises();
        renderAdminGrid();
        showOnlyScreen(adminScreen);

    } catch (error) {
        alert(error.message);
    }
});

backToCalendarButton.addEventListener("click", () => {
    if (!currentUser || !currentProfile) return;

    showOnlyScreen(calendarScreen);
    createCalendar();
});

function renderAdminGrid() {
    adminSurpriseGrid.innerHTML = "";

    for (let day = 1; day <= 24; day++) {
        const surprise = databaseSurprises.find(
            item => Number(item.day) === day
        );

        const card = document.createElement("button");
        card.type = "button";
        card.className = "admin-surprise-card";

        const number = document.createElement("span");
        number.className = "admin-day-number";
        number.textContent = `Giorno ${day}`;

        const title = document.createElement("strong");
        title.textContent = surprise
            ? surprise.title
            : "Nessuna sorpresa";

        const status = document.createElement("span");
        status.className = "admin-surprise-status";
        status.textContent = surprise
            ? "Modifica contenuto"
            : "Aggiungi contenuto";

        card.append(number, title, status);

        card.addEventListener("click", () => {
            openSurpriseEditor(surprise || null, day);
        });

        adminSurpriseGrid.appendChild(card);
    }
}

/* 24. EDITOR SORPRESE */

function showAdminMessage(message, isError = false) {
    adminEditorMessage.textContent = message;
    adminEditorMessage.classList.remove("hidden");

    adminEditorMessage.style.color = isError
        ? "#a8323e"
        : "#38734a";
}

function hideAdminMessage() {
    adminEditorMessage.textContent = "";
    adminEditorMessage.classList.add("hidden");
}

function populateDaySelect(selectedDay, currentId = null) {
    surpriseDayInput.innerHTML = "";

    for (let day = 1; day <= 24; day++) {
        const occupied = databaseSurprises.some(item =>
            Number(item.day) === day &&
            String(item.id) !== String(currentId)
        );

        if (occupied) continue;

        const option = document.createElement("option");
        option.value = day;
        option.textContent = `Giorno ${day}`;

        surpriseDayInput.appendChild(option);
    }

    surpriseDayInput.value = String(selectedDay);
}

function openSurpriseEditor(surprise = null, day = 1) {
    if (!isAdmin()) return;

    editingSurprise = surprise;

    surpriseForm.reset();
    hideAdminMessage();

    surpriseIdInput.value = surprise?.id || "";

    populateDaySelect(
        surprise ? surprise.day : day,
        surprise?.id || null
    );

    surpriseTitleInput.value = surprise?.title || "";
    surpriseContentInput.value = surprise?.content || "";
    surpriseUrlInput.value = surprise?.external_url || "";

    selectedFileName.textContent = surprise?.file_name
        ? `File attuale: ${surprise.file_name}`
        : "Nessun file selezionato";

    deleteSurpriseButton.classList.toggle(
        "hidden",
        !surprise
    );

    adminEditorModal.classList.remove("hidden");
}

function closeAdminEditor() {
    if (!adminEditorModal) return;

    adminEditorModal.classList.add("hidden");
    editingSurprise = null;
    hideAdminMessage();
}

addSurpriseButton.addEventListener("click", () => {
    if (!isAdmin()) return;

    const availableDay = Array.from(
        { length: 24 },
        (_, index) => index + 1
    ).find(day => !databaseSurprises.some(
        item => Number(item.day) === day
    ));

    if (!availableDay) {
        alert("Hai già creato tutte le 24 sorprese!");
        return;
    }

    openSurpriseEditor(null, availableDay);
});

closeAdminEditorButton.addEventListener("click", closeAdminEditor);

adminEditorModal.querySelector(".modal-backdrop")
    .addEventListener("click", closeAdminEditor);

surpriseFileInput.addEventListener("change", () => {
    const file = surpriseFileInput.files[0];

    selectedFileName.textContent = file
        ? file.name
        : editingSurprise?.file_name
            ? `File attuale: ${editingSurprise.file_name}`
            : "Nessun file selezionato";
});

/* 25. TIPO FILE */

function getFileType(file) {
    if (!file) return "file";

    const mime = file.type.toLowerCase();
    const extension = file.name.split(".").pop().toLowerCase();

    if (mime.startsWith("image/")) return "image";
    if (mime.startsWith("video/")) return "video";
    if (mime.startsWith("audio/")) return "audio";

    if (mime === "application/pdf" || extension === "pdf") {
        return "pdf";
    }

    return "file";
}

function safeFileName(name) {
    return name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9._-]/g, "_")
        .slice(0, 120);
}

/* 26. CARICAMENTO FILE */

async function uploadSurpriseFile(file, day) {
    const uniqueId = crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    const filePath =
        `${day}/${uniqueId}-${safeFileName(file.name)}`;

    const { data, error } = await window.supabaseClient
        .storage
        .from(STORAGE_BUCKET)
        .upload(filePath, file, {
            upsert: false,
            contentType: file.type || "application/octet-stream"
        });

    if (error) {
        console.error("Errore caricamento file:", error);

        throw new Error(
            "Caricamento file non riuscito. Controlla il limite di dimensione del bucket."
        );
    }

    return data.path;
}

/* 27. SALVATAGGIO SORPRESA */

surpriseForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (!isAdmin()) return;

    saveSurpriseButton.disabled = true;
    hideAdminMessage();

    let newlyUploadedPath = null;

    try {
        const day = Number(surpriseDayInput.value);
        const title = surpriseTitleInput.value.trim();
        const content = surpriseContentInput.value.trim();
        const externalUrl = surpriseUrlInput.value.trim();
        const file = surpriseFileInput.files[0];

        if (!title) {
            throw new Error("Inserisci il titolo della sorpresa.");
        }

        let filePath = editingSurprise?.file_path || null;
        let fileName = editingSurprise?.file_name || null;
        let mimeType = editingSurprise?.mime_type || null;
        let type = editingSurprise?.type || "text";

        if (file) {
            newlyUploadedPath = await uploadSurpriseFile(file, day);

            filePath = newlyUploadedPath;
            fileName = file.name;
            mimeType = file.type || "application/octet-stream";
            type = getFileType(file);

        } else if (!editingSurprise) {
            type = "text";
        }

        const payload = {
            day,
            title,
            type,
            content,
            file_path: filePath,
            file_name: fileName,
            mime_type: mimeType,
            external_url: externalUrl || null,
            updated_at: new Date().toISOString()
        };

        let result;

        if (editingSurprise) {
            result = await window.supabaseClient
                .from("surprises")
                .update(payload)
                .eq("id", editingSurprise.id)
                .select()
                .single();

        } else {
            result = await window.supabaseClient
                .from("surprises")
                .insert(payload)
                .select()
                .single();
        }

        if (result.error) {
            throw result.error;
        }

        if (newlyUploadedPath && editingSurprise?.file_path) {
            const { error: removeError } = await window.supabaseClient
                .storage
                .from(STORAGE_BUCKET)
                .remove([editingSurprise.file_path]);

            if (removeError) {
                console.warn("Vecchio file non eliminato:", removeError);
            }
        }

        await loadDatabaseSurprises();

        renderAdminGrid();
        createCalendar();
        closeAdminEditor();

        alert("Sorpresa salvata correttamente!");

    } catch (error) {
        console.error("Errore salvataggio sorpresa:", error);

        if (newlyUploadedPath) {
            await window.supabaseClient
                .storage
                .from(STORAGE_BUCKET)
                .remove([newlyUploadedPath]);
        }

        showAdminMessage(
            error.message || "Non è stato possibile salvare la sorpresa.",
            true
        );

    } finally {
        saveSurpriseButton.disabled = false;
    }
});

/* 28. ELIMINAZIONE SORPRESA */

deleteSurpriseButton.addEventListener("click", async () => {
    if (!isAdmin() || !editingSurprise) return;

    const confirmed = confirm(
        `Vuoi eliminare la sorpresa del giorno ${editingSurprise.day}?`
    );

    if (!confirmed) return;

    deleteSurpriseButton.disabled = true;

    try {
        const { error } = await window.supabaseClient
            .from("surprises")
            .delete()
            .eq("id", editingSurprise.id);

        if (error) throw error;

        if (editingSurprise.file_path) {
            const { error: storageError } = await window.supabaseClient
                .storage
                .from(STORAGE_BUCKET)
                .remove([editingSurprise.file_path]);

            if (storageError) {
                console.warn("File non eliminato:", storageError);
            }
        }

        await loadDatabaseSurprises();

        renderAdminGrid();
        createCalendar();
        closeAdminEditor();

        alert("Sorpresa eliminata.");

    } catch (error) {
        console.error("Errore eliminazione:", error);

        showAdminMessage(
            error.message || "Non è stato possibile eliminare la sorpresa.",
            true
        );

    } finally {
        deleteSurpriseButton.disabled = false;
    }
});

/* 29. CHIUSURA CON ESC */

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeModal();
        closeAdminEditor();
    }
});

/* 30. CONTO ALLA ROVESCIA */

function updateCountdown() {
    const availableDay = getAvailableDay();
    const now = Date.now();

    const christmasTimestamp =
        getItalianTimestamp(YEAR, 12, 25);

    if (now >= christmasTimestamp) {
        christmasCountdown.textContent = "Buon Natale! 🎄";
    } else {
        const christmasDays = Math.ceil(
            (christmasTimestamp - now) / 86400000
        );

        christmasCountdown.textContent =
            christmasDays === 1
                ? "Manca 1 giorno a Natale!"
                : `Mancano ${christmasDays} giorni a Natale!`;
    }

    if (availableDay >= 24) {
        nextCountdown.textContent = "Buon Natale! 🎄";
        return;
    }

    const nextDay = availableDay + 1;

    const targetTimestamp = getItalianTimestamp(
        YEAR,
        MONTH,
        nextDay
    );

    const difference = Math.max(0, targetTimestamp - now);

    const hours = Math.floor(difference / 3600000);
    const minutes = Math.floor((difference % 3600000) / 60000);
    const seconds = Math.floor((difference % 60000) / 1000);

    nextCountdown.textContent = [
        String(hours).padStart(2, "0"),
        String(minutes).padStart(2, "0"),
        String(seconds).padStart(2, "0")
    ].join(":");
}

/* 31. APERTURA CALENDARIO */

enterButton.addEventListener("click", () => {
    if (!currentUser || !currentProfile) {
        showLogin();
        return;
    }

    showOnlyScreen(calendarScreen);

    createCalendar();
    updateCountdown();

    lastAvailableDay = getAvailableDay();
});

/* 32. NEVE ANIMATA */

function createSnow() {
    const container = document.getElementById("snow-container");

    for (let i = 0; i < 35; i++) {
        const snowflake = document.createElement("span");

        snowflake.className = "snowflake";
        snowflake.textContent = Math.random() > 0.5 ? "❄" : "•";

        snowflake.style.left = `${Math.random() * 100}%`;
        snowflake.style.fontSize = `${8 + Math.random() * 12}px`;
        snowflake.style.animationDuration = `${8 + Math.random() * 12}s`;
        snowflake.style.animationDelay = `${Math.random() * -20}s`;

        container.appendChild(snowflake);
    }
}

/* 33. AGGIORNAMENTO AUTOMATICO */

function checkNewDay() {
    updateCountdown();

    if (
        currentUser &&
        !calendarScreen.classList.contains("hidden")
    ) {
        const availableDay = getAvailableDay();

        if (availableDay !== lastAvailableDay) {
            createCalendar();
            lastAvailableDay = availableDay;
        }
    }
}

/* 34. AVVIO */

async function initializeApp() {
    createSnow();
    showOnlyScreen(loginScreen);

    await restoreSession();

    updateCountdown();

    setInterval(checkNewDay, 1000);
}

initializeApp();

/* 35. SERVICE WORKER */

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js")
            .then(registration => {
                console.log(
                    "Service Worker attivo:",
                    registration.scope
                );
            })
            .catch(error => {
                console.error(
                    "Errore Service Worker:",
                    error
                );
            });
    });
}
