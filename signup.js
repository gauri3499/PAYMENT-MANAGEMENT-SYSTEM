
import { auth } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

const signupBtn = document.getElementById("signupBtn");

signupBtn.addEventListener("click", async () => {

    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;
    const message = document.getElementById("authMessage");

    try {

        const result = await createUserWithEmailAndPassword(
            auth, email, password
        );

        await signOut(auth);

        message.textContent = "Account created successfully!";

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1500);

    } catch (error) {

        message.textContent = error.message;

    }

});
