const terminal = document.getElementById('terminal');
let state = "MENU"; // Состояния: MENU, EMAIL_KEYWORD, EMAIL_PROVIDER

const HISTORY_FILE = "password_history";
const NICK_HISTORY_FILE = "nickname_history";

const nickAdjectives = ["cool", "dark", "fast", "smart", "brave", "wild", "silent", "lucky", "crazy", "neon", "cyber", "shadow", "frost", "iron", "golden", "epic"];
const nickNouns = ["wolf", "tiger", "dragon", "fox", "hawk", "ninja", "pirate", "robot", "ghost", "storm", "blade", "king", "coder", "hacker", "gamer", "master"];
const emailProviders = ["gmail", "yandex", "mail.ru", "outlook", "hotmail", "yahoo", "proton"];

function print(text) {
    terminal.innerHTML += `${text}<br>`;
    window.scrollTo(0, document.body.scrollHeight);
}

function createInput(callback) {
    const line = document.createElement('div');
    line.className = 'input-line';
    
    const prompt = document.createElement('span');
    prompt.className = 'prompt';
    prompt.innerText = '> ';
    
    const input = document.createElement('input');
    input.type = 'text';
    input.autocomplete = 'off';
    input.spellcheck = false;
    
    line.appendChild(prompt);
    line.appendChild(input);
    terminal.appendChild(line);
    input.focus();

    input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            const value = input.value.trim();
            input.disabled = true;
            print(`> ${value}`);
            callback(value);
            line.remove();
        }
    });

    // Возврат фокуса при клике в любое место терминала
    terminal.onclick = () => input.focus();
}

function getHistory(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

function saveHistory(key, value) {
    const history = getHistory(key);
    const date = new Date().toLocaleString('ru-RU');
    history.push({ value, created_at: date });
    localStorage.setItem(key, JSON.stringify(history));
}

function generatePassword() {
    const chars = "qwertyuiopasdfghjklzxcvbnmQWERTYUIOPASDFGHJKLZXCVBNM1234567890!@#$%^&*";
    let pass = "";
    for (let i = 0; i < 15; i++) {
        pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pass;
}

function generateNickname() {
    const adj = nickAdjectives[Math.floor(Math.random() * nickAdjectives.length)];
    const noun = nickNouns[Math.floor(Math.random() * nickNouns.length)];
    const num = Math.floor(Math.random() * 999) + 1;
    return `${adj}_${noun}${num}`;
}

function generateEmail(provider, keyword) {
    let login = "";
    if (keyword) {
        keyword = keyword.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (keyword) {
            if (/^[0-9]/.test(keyword)) keyword = String.fromCharCode(97 + Math.floor(Math.random() * 26)) + keyword;
            const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
            let tail = "";
            for (let i = 0; i < 4; i++) tail += chars.charAt(Math.floor(Math.random() * chars.length));
            login = keyword + tail;
        }
    }
    if (!login) {
        const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
        for (let i = 0; i < 8; i++) login += chars.charAt(Math.floor(Math.random() * chars.length));
        if (/^[0-9]/.test(login)) login = "a" + login.substring(1);
    }
    
    let domain = "";
    if (provider === "random") {
        const randomProv = emailProviders[Math.floor(Math.random() * emailProviders.length)];
        domain = randomProv + (randomProv === "mail.ru" ? "" : (randomProv === "yandex" ? ".ru" : ".com"));
        if (randomProv === "proton") domain = "proton.me";
    } else {
        domain = provider + (provider === "mail.ru" ? "" : (provider === "yandex" ? ".ru" : ".com"));
        if (provider === "proton") domain = "proton.me";
    }
    
    return `${login}@${domain}`;
}

function showHistory(key, title) {
    const history = getHistory(key);
    if (history.length === 0) {
        print(`\n[ ${title}: пусто ]`);
        return;
    }
    print(`\n=== ${title} ===`);
    history.forEach((item, index) => {
        print(`${index + 1}. ${item.value} (создан: ${item.created_at})`);
    });
}

function showMenu() {
    state = "MENU";
    print("\n=== МЕНЮ ===");
    print("1. Сгенерировать пароль");
    print("2. Показать историю паролей");
    print("3. Сгенерировать никнейм");
    print("4. Показать историю никнеймов");
    print("5. Сгенерировать почту");
    
    createInput((choice) => {
        if (choice === "1") {
            const pass = generatePassword();
            saveHistory(HISTORY_FILE, pass);
            print(`\nСгенерированный пароль: ${pass}`);
            showMenu();
        } else if (choice === "2") {
            showHistory(HISTORY_FILE, "История паролей");
            showMenu();
        } else if (choice === "3") {
            const nick = generateNickname();
            saveHistory(NICK_HISTORY_FILE, nick);
            print(`\nСгенерированный никнейм: ${nick}`);
            showMenu();
        } else if (choice === "4") {
            showHistory(NICK_HISTORY_FILE, "История никнеймов");
            showMenu();
        } else if (choice === "5") {
            print("\nВведите ключевое слово для логина (Enter — пропустить):");
            state = "EMAIL_KEYWORD";
            createInput((keyword) => {
                askProvider(keyword);
            });
        } else {
            print("Некорректный ввод. Попробуйте снова.");
            showMenu();
        }
    });
}

function askProvider(keyword) {
    print("\nВыберите провайдера почты:");
    emailProviders.forEach((p, i) => print(`${i + 1}. ${p}`));
    print(`${emailProviders.length + 1}. Случайный`);
    
    createInput((choice) => {
        let provider = "random";
        if (choice >= "1" && choice <= "7") {
            provider = emailProviders[parseInt(choice) - 1];
        } else if (choice !== "8") {
            print("Некорректный ввод — выбран случайный провайдер.");
        }
        
        const email = generateEmail(provider, keyword);
        print(`\nСгенерированная почта: ${email}`);
        showMenu();
    });
}

// Инициализация
print("System initialized...");
print("Connection established.");
showMenu();