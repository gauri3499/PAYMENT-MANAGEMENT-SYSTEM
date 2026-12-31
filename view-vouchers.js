
import { auth, db } from "./firebase.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

const tableBody = document.getElementById("voucherTableBody");
const message = document.getElementById("voucherMessage");

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const searchMessage = document.getElementById("searchMessage");

let allVouchers = [];


// DISPLAY VOUCHERS

function displayVouchers(vouchers) {

    tableBody.innerHTML = "";

    if (vouchers.length === 0) {

        message.textContent = "No vouchers found.";
        return;

    }

    vouchers.forEach((item) => {

        const voucher = item.data;
        const voucherId = item.id;

        const row = document.createElement("tr");

        const values = [
            voucher.requestor,
            voucher.company,
            voucher.date,
            voucher.paidTo,
            "₹ " + (Number(voucher.amount) || 0).toLocaleString("en-IN"),
            voucher.paymentMode
        ];

        values.forEach((value) => {

            const cell = document.createElement("td");
            cell.textContent = value ?? "";
            row.appendChild(cell);

        });

        // VIEW DETAILS BUTTON

        const actionCell = document.createElement("td");

        const viewButton = document.createElement("button");

        viewButton.textContent = "View Details";

        viewButton.addEventListener("click", () => {

            window.location.href =
                "voucher-details.html?id=" + encodeURIComponent(voucherId);

        });

        actionCell.appendChild(viewButton);
        row.appendChild(actionCell);

        tableBody.appendChild(row);

    });

    message.textContent = "Showing " + vouchers.length + " voucher(s).";

}


// SEARCH FUNCTION

function searchVouchers() {

    const searchValue = searchInput.value.trim().toLowerCase();

    if (searchValue === "") {

        displayVouchers(allVouchers);
        searchMessage.textContent = "Please enter something to search.";
        return;

    }

    const filteredVouchers = allVouchers.filter((item) => {

        const voucher = item.data;

        return [

            voucher.requestor,
            voucher.company,
            voucher.date,
            voucher.paidTo,
            voucher.paymentMode

        ].some((value) =>

            String(value ?? "").toLowerCase().includes(searchValue)

        );

    });

    displayVouchers(filteredVouchers);

    searchMessage.textContent =
        filteredVouchers.length + " matching voucher(s) found.";

}


// CLEAR SEARCH

function clearSearch() {

    searchInput.value = "";
    searchMessage.textContent = "";

    displayVouchers(allVouchers);

}


// AUTHENTICATION AND FIREBASE DATA

onAuthStateChanged(auth, async (user) => {

    if (!user) {

        window.location.href = "login.html";
        return;

    }

    try {

        const querySnapshot = await getDocs(
            collection(db, "payment_vouchers")
        );

        allVouchers = [];

        querySnapshot.forEach((documentSnapshot) => {

            allVouchers.push({

                id: documentSnapshot.id,
                data: documentSnapshot.data()

            });

        });

        displayVouchers(allVouchers);

    } catch (error) {

        console.error(error);

        message.textContent =
            "Error loading vouchers: " + error.message;

    }

});


// BUTTON EVENTS

searchBtn.addEventListener("click", searchVouchers);

clearSearchBtn.addEventListener("click", clearSearch);


// ENTER KEY SEARCH

searchInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {

        searchVouchers();

    }

});
