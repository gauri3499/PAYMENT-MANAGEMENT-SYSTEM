
import { auth, db } from "./firebase.js";

import {
    collection,
    getDocs,
    query,
    orderBy,
    where,
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";


// ======================================
// HTML ELEMENTS
// ======================================

const totalVouchers = document.getElementById("totalVouchers");
const totalAmount = document.getElementById("totalAmount");

const pendingVouchers = document.getElementById("pendingVouchers");
const approvedVouchers = document.getElementById("approvedVouchers");
const rejectedVouchers = document.getElementById("rejectedVouchers");

const recentVoucherBody = document.getElementById("recentVoucherBody");
const dashboardMessage = document.getElementById("dashboardMessage");

const logoutBtn = document.getElementById("logoutBtn");

const fromDate = document.getElementById("fromDate");
const toDate = document.getElementById("toDate");

const filterDateBtn = document.getElementById("filterDateBtn");
const resetDateBtn = document.getElementById("resetDateBtn");

const dateFilterMessage = document.getElementById("dateFilterMessage");


// ======================================
// VOUCHER SEARCH ELEMENTS
// ======================================

const searchEmployee = document.getElementById("searchEmployee");
const searchPaidTo = document.getElementById("searchPaidTo");
const searchCompany = document.getElementById("searchCompany");
const searchSite = document.getElementById("searchSite");

const searchVoucherBtn = document.getElementById("searchVoucherBtn");
const resetVoucherSearchBtn = document.getElementById("resetVoucherSearchBtn");

const viewFilteredRecordsBtn =
    document.getElementById("viewFilteredRecordsBtn");

const voucherSearchMessage =
    document.getElementById("voucherSearchMessage");

const searchTotalVouchers =
    document.getElementById("searchTotalVouchers");

const searchTotalAmount =
    document.getElementById("searchTotalAmount");

const voucherSearchResultsBody =
    document.getElementById("voucherSearchResultsBody");


// ======================================
// GLOBAL VARIABLES
// ======================================

let allVouchers = [];

let filteredSearchVouchers = [];

let statusChart = null;
let monthlyPaymentChart = null;


// ======================================
// FORMAT AMOUNT
// ======================================

function formatAmount(amount) {

    return "₹ " + Number(amount || 0).toLocaleString("en-IN");

}


// ======================================
// CREATE / UPDATE CHARTS
// ======================================

function updateCharts(vouchers) {

    let pending = 0;
    let approved = 0;
    let rejected = 0;

    vouchers.forEach((item) => {

        const status = item.data.status || "Pending";

        if (status === "Pending") pending++;
        else if (status === "Approved") approved++;
        else if (status === "Rejected") rejected++;

    });


    // PIE CHART

    const statusCanvas = document.getElementById("statusChart");

    if (statusCanvas && typeof Chart !== "undefined") {

        if (statusChart) {
            statusChart.destroy();
        }

        statusChart = new Chart(statusCanvas, {

            type: "pie",

            data: {

                labels: ["Pending", "Approved", "Rejected"],

                datasets: [{

                    data: [pending, approved, rejected],

                    backgroundColor: [
                        "#f59e0b",
                        "#16a34a",
                        "#dc2626"
                    ],

                    borderWidth: 2,
                    borderColor: "#ffffff"

                }]

            },

            options: {

                responsive: true,
                maintainAspectRatio: false,

                plugins: {

                    legend: {
                        position: "bottom"
                    },

                    tooltip: {

                        callbacks: {

                            label: function (context) {

                                return context.label + ": " +
                                    context.raw + " vouchers";

                            }

                        }

                    }

                }

            }

        });

    }


    // MONTHLY PAYMENT DATA

    const monthlyTotals = {};

    vouchers.forEach((item) => {

        const voucher = item.data;

        if (!voucher.date) return;

        const dateParts = voucher.date.split("-");

        if (dateParts.length !== 3) return;

        const year = dateParts[0];
        const month = dateParts[1];

        const monthKey = year + "-" + month;

        const amount = Number(voucher.amount) || 0;

        monthlyTotals[monthKey] =
            (monthlyTotals[monthKey] || 0) + amount;

    });


    // SORT MONTHS

    const sortedMonths = Object.keys(monthlyTotals).sort();

    const monthLabels = sortedMonths.map((monthKey) => {

        const [year, month] = monthKey.split("-");

        const date = new Date(
            Number(year),
            Number(month) - 1,
            1
        );

        return date.toLocaleString("en-IN", {
            month: "short",
            year: "numeric"
        });

    });

    const monthlyAmounts = sortedMonths.map(
        (monthKey) => monthlyTotals[monthKey]
    );


    // BAR CHART

    const monthlyCanvas =
        document.getElementById("monthlyPaymentChart");

    if (monthlyCanvas && typeof Chart !== "undefined") {

        if (monthlyPaymentChart) {
            monthlyPaymentChart.destroy();
        }

        monthlyPaymentChart = new Chart(monthlyCanvas, {

            type: "bar",

            data: {

                labels: monthLabels,

                datasets: [{

                    label: "Monthly Payment Amount",

                    data: monthlyAmounts,

                    backgroundColor: "#2563eb",

                    borderRadius: 6,

                    maxBarThickness: 55

                }]

            },

            options: {

                responsive: true,
                maintainAspectRatio: false,

                scales: {

                    y: {

                        beginAtZero: true,

                        ticks: {

                            callback: function (value) {

                                return "₹ " +
                                    Number(value).toLocaleString("en-IN");

                            }

                        }

                    }

                },

                plugins: {

                    legend: {
                        display: false
                    }

                }

            }

        });

    }

}


// ======================================
// DISPLAY DASHBOARD DATA
// ======================================

function displayDashboard(vouchers) {

    totalVouchers.textContent = vouchers.length;

    let amount = 0;

    vouchers.forEach((item) => {

        amount += Number(item.data.amount) || 0;

    });

    totalAmount.textContent = formatAmount(amount);


    // APPROVAL SUMMARY

    let pending = 0;
    let approved = 0;
    let rejected = 0;

    vouchers.forEach((item) => {

        const status = item.data.status || "Pending";

        if (status === "Pending") pending++;
        else if (status === "Approved") approved++;
        else if (status === "Rejected") rejected++;

    });

    if (pendingVouchers) pendingVouchers.textContent = pending;
    if (approvedVouchers) approvedVouchers.textContent = approved;
    if (rejectedVouchers) rejectedVouchers.textContent = rejected;


    // UPDATE CHARTS

    updateCharts(vouchers);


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
            formatAmount(Number(voucher.amount) || 0),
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


// ======================================
// EMPLOYEE / PAID TO / COMPANY / SITE SEARCH
// ======================================

function searchVouchers() {

    const employee = searchEmployee.value.trim().toLowerCase();
    const paidTo = searchPaidTo.value.trim().toLowerCase();
    const company = searchCompany.value.trim().toLowerCase();
    const site = searchSite.value.trim().toLowerCase();

    voucherSearchResultsBody.innerHTML = "";

    voucherSearchMessage.textContent = "";

    filteredSearchVouchers = [];

    if (!employee && !paidTo && !company && !site) {

        voucherSearchMessage.textContent =
            "Please enter at least one search filter.";

        searchTotalVouchers.textContent = "0";
        searchTotalAmount.textContent = formatAmount(0);

        return;

    }


    // MATCH ONLY THE RESPECTIVE FIELDS

    const filteredVouchers = allVouchers.filter((item) => {

        const voucher = item.data;

        const employeeMatch = !employee ||
            (voucher.requestor || "").toLowerCase().includes(employee);

        const paidToMatch = !paidTo ||
            (voucher.paidTo || "").toLowerCase().includes(paidTo);

        const companyMatch = !company ||
            (voucher.company || "").toLowerCase().includes(company);

        const siteMatch = !site ||
            (voucher.site || "").toLowerCase().includes(site);

        return employeeMatch &&
            paidToMatch &&
            companyMatch &&
            siteMatch;

    });


    // STORE FILTERED RECORDS

    filteredSearchVouchers = filteredVouchers;


    // CALCULATE TOTAL AMOUNT

    let total = 0;

    filteredVouchers.forEach((item) => {

        total += Number(item.data.amount) || 0;

    });

    searchTotalVouchers.textContent = filteredVouchers.length;

    searchTotalAmount.textContent = formatAmount(total);


    if (filteredVouchers.length === 0) {

        voucherSearchMessage.textContent =
            "No matching vouchers found.";

        return;

    }

    voucherSearchMessage.textContent =
        "Found " + filteredVouchers.length +
        " matching voucher(s). Click View Filtered Records to see details.";

}


// ======================================
// SHOW FILTERED RECORDS
// ======================================

function showFilteredRecords() {

    voucherSearchResultsBody.innerHTML = "";

    if (filteredSearchVouchers.length === 0) {

        voucherSearchMessage.textContent =
            "Please search vouchers first.";

        return;

    }


    filteredSearchVouchers.forEach((item) => {

        const voucher = item.data;

        const row = document.createElement("tr");

        const values = [

            voucher.voucherNumber || voucher.voucherNo || item.id,
            voucher.requestor || "",
            voucher.company || "",
            voucher.date || "",
            voucher.site || "",
            voucher.paidTo || "",
            voucher.purpose || "",
            formatAmount(Number(voucher.amount) || 0),
            voucher.paymentMode || "",
            voucher.bankHolder || "",
            voucher.accountNo || "",
            voucher.ifsc || "",
            voucher.branch || "",
            voucher.checkedBy || "",
            voucher.checkedDate || "",
            voucher.status || "Pending"

        ];

        values.forEach((value) => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        voucherSearchResultsBody.appendChild(row);

    });


    voucherSearchMessage.textContent =
        "Showing " + filteredSearchVouchers.length +
        " filtered voucher records.";

}


// ======================================
// RESET VOUCHER SEARCH
// ======================================

function resetVoucherSearch() {

    searchEmployee.value = "";
    searchPaidTo.value = "";
    searchCompany.value = "";
    searchSite.value = "";

    filteredSearchVouchers = [];

    voucherSearchResultsBody.innerHTML = "";

    searchTotalVouchers.textContent = "0";

    searchTotalAmount.textContent = formatAmount(0);

    voucherSearchMessage.textContent =
        "Search has been reset.";

}


// ======================================
// APPLY DATE FILTER
// ======================================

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

        if (!voucherDate) return false;

        if (startDate && voucherDate < startDate) return false;

        if (endDate && voucherDate > endDate) return false;

        return true;

    });

    displayDashboard(filteredVouchers);

    dateFilterMessage.textContent =
        "Found " + filteredVouchers.length +
        " voucher(s) for selected date range.";

}


// ======================================
// RESET DATE FILTER
// ======================================

function resetDateFilter() {

    fromDate.value = "";
    toDate.value = "";

    dateFilterMessage.textContent =
        "Showing all voucher records.";

    displayDashboard(allVouchers);

}


// ======================================
// AUTHENTICATION AND FIREBASE DATA
// ======================================

onAuthStateChanged(auth, async (user) => {

    if (!user) {

        window.location.replace("login.html");

        return;

    }

    try {

        // CHECK ADMIN ROLE

        const roleRef = doc(db, "user_roles", user.uid);

        const roleSnap = await getDoc(roleRef);

        const isAdmin =
            roleSnap.exists() &&
            roleSnap.data().role === "admin";


        // BLOCK NORMAL USERS

        if (!isAdmin) {

            window.location.replace("voucher.html");

            return;

        }


        // LOAD ALL VOUCHERS - ADMIN ONLY

        const voucherQuery = query(

            collection(db, "payment_vouchers"),

            orderBy("createdAt", "desc")

        );

        const snapshot = await getDocs(voucherQuery);

        allVouchers = snapshot.docs.map((documentSnapshot) => ({

            id: documentSnapshot.id,

            data: documentSnapshot.data()

        }));


        // SORT VOUCHERS

        allVouchers.sort((a, b) => {

            const dateA = a.data.createdAt?.toMillis?.() || 0;

            const dateB = b.data.createdAt?.toMillis?.() || 0;

            return dateB - dateA;

        });


        displayDashboard(allVouchers);

    } catch (error) {

        console.error("Dashboard Error:", error);

        dashboardMessage.textContent =
            "Error loading dashboard: " + error.message;

        totalVouchers.textContent = "Error";

        totalAmount.textContent = "Error";

    }

});


// ======================================
// BUTTON EVENTS
// ======================================

filterDateBtn.addEventListener("click", applyDateFilter);

resetDateBtn.addEventListener("click", resetDateFilter);

searchVoucherBtn.addEventListener("click", searchVouchers);

resetVoucherSearchBtn.addEventListener("click", resetVoucherSearch);

viewFilteredRecordsBtn.addEventListener("click", showFilteredRecords);


// ======================================
// LOGOUT
// ======================================

logoutBtn.addEventListener("click", async () => {

    try {

        await signOut(auth);

        window.location.href = "login.html";

    } catch (error) {

        alert("Logout failed: " + error.message);

    }

});


// ======================================
// PDF REPORT DOWNLOAD FUNCTION
// ======================================

window.downloadVoucherPDF = function (status) {

    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF();

    let filteredVouchers = allVouchers;

    if (status !== "All") {

        filteredVouchers = allVouchers.filter(
            item => (item.data.status || "Pending") === status
        );

    }

    if (filteredVouchers.length === 0) {

        alert("No vouchers found for " + status);

        return;

    }


    // PDF HEADING

    pdf.setFontSize(18);

    pdf.text("PAYMENT VOUCHER REPORT", 14, 20);

    pdf.setFontSize(11);

    pdf.text("Status: " + status, 14, 30);

    pdf.text(
        "Total Vouchers: " + filteredVouchers.length,
        14,
        38
    );


    // PDF TABLE

    pdf.autoTable({

        startY: 45,

        head: [[

            "Voucher No",
            "Date",
            "Requestor",
            "Company",
            "Paid To",
            "Amount",
            "Status"

        ]],

        body: filteredVouchers.map(item => [

            item.data.voucherNumber || item.data.voucherNo || item.id,
            item.data.date || "-",
            item.data.requestor || "-",
            item.data.company || "-",
            item.data.paidTo || "-",
            "Rs. " + Number(item.data.amount || 0).toLocaleString("en-IN"),
            item.data.status || "Pending"

        ]),

        theme: "grid",

        styles: {
            fontSize: 8
        },

        headStyles: {
            fillColor: [38, 63, 112]
        }

    });


    // DOWNLOAD PDF

    pdf.save("Voucher_Report_" + status + ".pdf");

};
