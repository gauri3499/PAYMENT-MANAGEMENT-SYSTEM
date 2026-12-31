import { auth } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

const voucherForm = document.getElementById("voucherForm");

onAuthStateChanged(auth, (user) => {

    if (user) {
        voucherForm.style.display = "block";
    } else {
        window.location.replace("login.html");
    }

});