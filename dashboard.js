
import { auth, db } from "./firebase.js";

import {
    collection,
    getDocs,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";


// HTML ELEMENTS

const totalVouchers = document.getElementById("totalVouchers");
const totalAmount = document.getElementById("totalAmount");

const recentVoucherBody =
    document.getElementById("recentVoucherBody");

const dashboardMessage =
    document.getElementById("dashboardMessage");

const logoutBtn = document.getElementById("logoutBtn");

const fromDate = document.getElementById("fromDate");
const toDate = document.getElementById("toDate");

const filterDateBtn =
    document.getElementById("filterDateBtn");

const resetDateBtn =
    document.getElementById("resetDateBtn");

const dateFilterMessage =
    document.getElementById("dateFilterMessage");


// STORE ALL VOUCHERS

let allVouchers = [];


// DISPLAY DASHBOARD DATA

function displayDashboard(vouchers) {

    // TOTAL VOUCHERS

    totalVouchers.textContent = vouchers.length;

    // TOTAL AMOUNT

    let amount = 0;

    vouchers.forEach((item) => {

        amount += Number(item.data.amount) || 0;

    });

    totalAmount.textContent =
        "₹ " + amount.toLocaleString("en-IN");


    // RECENT 5 VOUCHERS

    recentVoucherBody.innerHTML = "";

    const recentVouchers = vouchers.slice(0, 5);

    if (recentVouchers.length === 0) {

        dashboardMessage.textContent =
            "No vouchers found for selected date.";

        return;

    }

    dashboardMessage.textContent =
        "Showing latest " + recentVouchers.length + " vouchers";


    recentVouchers.forEach((item) => {

        const voucher = item.data;

        const row = document.createElement("tr");

        const values = [

            voucher.requestor,
            voucher.company,
            voucher.date,
            voucher.paidTo,

            "₹ " + (Number(voucher.amount) || 0)
                .toLocaleString("en-IN"),

            voucher.paymentMode

        ];

        values.forEach((value) => {

            const cell = document.createElement("td");

            cell.textContent = value ?? "";

            row.appendChild(cell);

        });

        recentVoucherBody.appendChild(row);

    });

}


// APPLY DATE FILTER

function applyDateFilter() {

    const startDate = fromDate.value;
    const endDate = toDate.value;

    dateFilterMessage.textContent = "";

    if (!startDate && !endDate) {

        dateFilterMessage.textContent =
            "Please select at least one date.";

        return;

    }

    if (startDate && endDate && startDate > endDate) {

        dateFilterMessage.textContent =
            "From Date cannot be greater than To Date.";

        return;

    }

    const filteredVouchers = allVouchers.filter((item) => {

        const voucherDate = item.data.date;

        if (!voucherDate) {
            return false;
        }

        if (startDate && voucherDate < startDate) {
            return false;
        }

        if (endDate && voucherDate > endDate) {
            return false;
        }

        return true;

    });

    displayDashboard(filteredVouchers);

    dateFilterMessage.textContent =
        "Found " + filteredVouchers.length +
        " voucher(s) for selected date range.";

}


// RESET DATE FILTER

function resetDateFilter() {

    fromDate.value = "";
    toDate.value = "";

    dateFilterMessage.textContent =
        "Showing all voucher records.";

    displayDashboard(allVouchers);

}


// AUTHENTICATION AND FIREBASE DATA

onAuthStateChanged(auth, async (user) => {

    if (!user) {

        window.location.replace("login.html");
        return;

    }

    try {

        const voucherQuery = query(
            collection(db, "payment_vouchers"),
            orderBy("createdAt", "desc")
        );

        const snapshot = await getDocs(voucherQuery);

        allVouchers = snapshot.docs.map((documentSnapshot) => ({

            id: documentSnapshot.id,
            data: documentSnapshot.data()

        }));

        displayDashboard(allVouchers);

    } catch (error) {

        console.error("Dashboard Error:", error);

        dashboardMessage.textContent =
            "Error loading dashboard: " + error.message;

        totalVouchers.textContent = "Error";
        totalAmount.textContent = "Error";

    }

});


// BUTTON EVENTS

filterDateBtn.addEventListener("click", applyDateFilter);

resetDateBtn.addEventListener("click", resetDateFilter);


// LOGOUT

logoutBtn.addEventListener("click", async () => {

    try {

        await signOut(auth);

        window.location.href = "login.html";

    } catch (error) {

        alert("Logout failed: " + error.message);

    }

});
