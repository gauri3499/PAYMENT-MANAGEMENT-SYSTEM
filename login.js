
import { auth, db } from "./firebase.js";

import {
    signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const loginBtn = document.getElementById("loginBtn");

loginBtn.addEventListener("click", async () => {

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    const message = document.getElementById("loginMessage");

    try {

        loginBtn.disabled = true;
        loginBtn.textContent = "Logging in...";

        // Firebase Login
        const userCredential =
            await signInWithEmailAndPassword(auth, email, password);

        const user = userCredential.user;

        // Check User Role
        const roleRef = doc(db, "user_roles", user.uid);
        const roleSnap = await getDoc(roleRef);

        let userRole = "user";

        if (roleSnap.exists()) {
            userRole = roleSnap.data().role || "user";
        }

        message.textContent = "Login successful!";

        // Admin Redirect
        if (userRole === "admin") {

            window.location.href = "dashboard.html";

        } else {

            // Normal User Redirect
            window.location.href = "voucher.html";

        }

    } catch (error) {

        console.error(error);

        message.textContent = error.message;

        loginBtn.disabled = false;
        loginBtn.textContent = "Login to Account";

    }

});
