
import { auth } from "./firebase.js";

import {
    signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

const loginBtn = document.getElementById("loginBtn");

loginBtn.addEventListener("click", async () => {

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    const message = document.getElementById("loginMessage");

    try {

        await signInWithEmailAndPassword(auth, email, password);

        message.textContent = "Login successful!";

        // window.location.href = "index.html";
        window.location.href = "dashboard.html";

    } catch (error) {

        message.textContent = error.message;

    }

});
