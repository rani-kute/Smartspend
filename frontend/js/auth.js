document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // DASHBOARD AUTHENTICATION CHECK
    // =====================================

    const isDashboard = document.getElementById("dashboard");

    if (isDashboard && !getToken()) {
        window.location.replace("login.html");
        return;
    }

    // =====================================
    // LOGIN
    // =====================================

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {

        loginForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const username = document.getElementById("loginUsername").value.trim();
            const password = document.getElementById("loginPassword").value;
            const message = document.getElementById("loginMessage");
            const button = loginForm.querySelector("button[type='submit']");

            showMessage(message, "Please wait...", "success");
            button.disabled = true;
            button.textContent = "Logging in...";

            try {

                const response = await API.login({
                    username: username,
                    password: password
                });

                if (!response.token) {
                    throw new Error("Login token was not received.");
                }

                saveToken(response.token);
                saveUser(response.username, response.email);

                showMessage(message, "Login successful! Opening dashboard...", "success");

                setTimeout(function () {
                    window.location.replace("index.html");
                }, 500);

            } catch (error) {

                showMessage(message, error.message || "Login failed.", "error");

                button.disabled = false;
                button.textContent = "Login to SmartSpend";
            }

        });

    }


    // =====================================
    // REGISTRATION
    // =====================================

    const registerForm = document.getElementById("registerForm");

    if (registerForm) {

        registerForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const username = document.getElementById("registerUsername").value.trim();
            const email = document.getElementById("registerEmail").value.trim();
            const password = document.getElementById("registerPassword").value;
            const confirmPassword = document.getElementById("confirmPassword");
            const message = document.getElementById("registerMessage");
            const button = registerForm.querySelector("button[type='submit']");

            if (confirmPassword && password !== confirmPassword.value) {
                showMessage(message, "Passwords do not match.", "error");
                return;
            }

            if (password.length < 6) {
                showMessage(message, "Password must contain at least 6 characters.", "error");
                return;
            }

            button.disabled = true;
            button.textContent = "Creating Account...";

            showMessage(message, "Please wait...", "success");

            try {

                await API.register({
                    username: username,
                    email: email,
                    password: password
                });

                showMessage(message, "Registration successful! Redirecting to login...", "success");

                setTimeout(function () {
                    window.location.replace("login.html");
                }, 1000);

            } catch (error) {

                showMessage(message, error.message || "Registration failed.", "error");

                button.disabled = false;
                button.textContent = "Create My Account";
            }

        });

    }


    // =====================================
    // USER INFORMATION ON DASHBOARD
    // =====================================

    if (isDashboard && getToken()) {

        const username = getUsername();

        const welcomeUser = document.getElementById("welcomeUser");
        const headerUsername = document.getElementById("headerUsername");
        const userAvatar = document.getElementById("userAvatar");

        if (welcomeUser) {
            welcomeUser.textContent = username;
        }

        if (headerUsername) {
            headerUsername.textContent = username;
        }

        if (userAvatar) {
            userAvatar.textContent = username.charAt(0).toUpperCase();
        }
    }


    // =====================================
    // LOGOUT
    // =====================================

    const logoutBtn = document.getElementById("logoutBtn");

    if (logoutBtn) {

        logoutBtn.addEventListener("click", function () {

            clearAuth();

            window.location.replace("login.html");

        });

    }

});