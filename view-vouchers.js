
import { auth, db } from "./firebase.js";

import {
    collection,
    getDocs,
    deleteDoc,
    doc,
    getDoc,
    query,
    where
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
const exportExcelBtn = document.getElementById("exportExcelBtn");

let allVouchers = [];
let isAdmin = false;

// GET STATUS FROM DASHBOARD URL

const urlParams = new URLSearchParams(window.location.search);
const selectedStatus = urlParams.get("status");

const validStatuses = ["Pending", "Approved", "Rejected"];

const activeStatus = validStatuses.includes(selectedStatus)
    ? selectedStatus
    : "All";


// GET FILTERED VOUCHERS

function getFilteredVouchers() {

    if (activeStatus === "All") {
        return allVouchers;
    }

    return allVouchers.filter((item) => {

        const status = item.data.status || "Pending";

        return status === activeStatus;

    });

}


// DISPLAY VOUCHERS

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

        // 7 VOUCHER DATA COLUMNS

        const values = [
            voucher.voucherNumber || "N/A",
            voucher.requestor || "",
            voucher.company || "",
            voucher.date || "",
            voucher.paidTo || "",
            "₹ " + (Number(voucher.amount) || 0).toLocaleString("en-IN"),
            voucher.paymentMode || ""
        ];

        values.forEach((value) => {

            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);

        });

        // 8 STATUS COLUMN

        const status = voucher.status || "Pending";

        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");

        statusBadge.textContent = status;
        statusBadge.classList.add(
            "voucher-status",
            status.toLowerCase()
        );

        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);

        // 9 ACTION COLUMN

        const actionCell = document.createElement("td");

        const viewButton = document.createElement("button");

        viewButton.textContent = "View Details";

        viewButton.addEventListener("click", () => {

            window.location.href =
                "voucher-details.html?id=" + encodeURIComponent(voucherId);

        });

        actionCell.appendChild(viewButton);

        // DELETE - ADMIN ONLY

        if (isAdmin) {

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.classList.add("delete-btn");

            deleteButton.addEventListener("click", async () => {

                const confirmDelete = confirm(
                    "Are you sure you want to delete this voucher?"
                );

                if (!confirmDelete) return;

                try {

                    await deleteDoc(
                        doc(db, "payment_vouchers", voucherId)
                    );

                    allVouchers = allVouchers.filter(
                        item => item.id !== voucherId
                    );

                    searchMessage.textContent =
                        "Voucher deleted successfully!";

                    searchVouchers();

                } catch (error) {

                    console.error("Delete Error:", error);

                    message.textContent =
                        "Error deleting voucher: " + error.message;

                }

            });

            actionCell.appendChild(deleteButton);

        }

        row.appendChild(actionCell);
        tableBody.appendChild(row);

    });

    message.textContent =
        "Showing " + vouchers.length + " voucher(s).";

}


// // STATUS COLUMN

// const statusCell = document.createElement("td");
// const statusBadge = document.createElement("span");

// statusBadge.textContent = status;
// statusBadge.classList.add("voucher-status", status.toLowerCase());

// statusCell.appendChild(statusBadge);
// row.appendChild(statusCell);
// values.forEach((value) => {

//     const cell = document.createElement("td");
//     cell.textContent = value ?? "";
//     row.appendChild(cell);

// });

// const actionCell = document.createElement("td");

// // VIEW DETAILS

// const viewButton = document.createElement("button");

// viewButton.textContent = "View Details";

// viewButton.addEventListener("click", () => {

//     window.location.href =
//         "voucher-details.html?id=" + encodeURIComponent(voucherId);

// });

// actionCell.appendChild(viewButton);


// // DELETE - ADMIN ONLY

// if (isAdmin) {

//     const deleteButton = document.createElement("button");

//     deleteButton.textContent = "Delete";
//     deleteButton.classList.add("delete-btn");

//     deleteButton.addEventListener("click", async () => {

//         const confirmDelete = confirm(
//             "Are you sure you want to delete this voucher?"
//         );

//         if (!confirmDelete) return;

//         try {

//             await deleteDoc(
//                 doc(db, "payment_vouchers", voucherId)
//             );

//             allVouchers = allVouchers.filter(
//                 item => item.id !== voucherId
//             );

//             searchMessage.textContent =
//                 "Voucher deleted successfully!";

//             searchVouchers();

//         } catch (error) {

//             console.error("Delete Error:", error);

//             message.textContent =
//                 "Error deleting voucher: " + error.message;

//         }

//     });

//     actionCell.appendChild(deleteButton);

// }

// row.appendChild(actionCell);
// tableBody.appendChild(row);

//     });

// message.textContent =
//     "Showing " + vouchers.length + " voucher(s).";

// }


// SEARCH FUNCTION

function searchVouchers() {

    const searchValue = searchInput.value.trim().toLowerCase();

    let filteredVouchers = getFilteredVouchers();

    if (searchValue !== "") {

        filteredVouchers = filteredVouchers.filter((item) => {

            const voucher = item.data;

            return [
                voucher.voucherNumber,
                voucher.requestor,
                voucher.company,
                voucher.date,
                voucher.paidTo,
                voucher.paymentMode
            ].some((value) =>
                String(value ?? "").toLowerCase().includes(searchValue)
            );

        });

        searchMessage.textContent =
            filteredVouchers.length + " matching voucher(s) found.";

    } else {

        searchMessage.textContent = "";

    }

    displayVouchers(filteredVouchers);

}


// CLEAR SEARCH

function clearSearch() {

    searchInput.value = "";
    searchMessage.textContent = "";

    displayVouchers(getFilteredVouchers());

}


// EXPORT TO EXCEL

function exportToExcel() {

    const vouchersToExport = getFilteredVouchers();

    if (vouchersToExport.length === 0) {
        alert("No vouchers available to export!");
        return;
    }

    const excelData = vouchersToExport.map((item) => {

        const voucher = item.data;

        return {
            "Voucher Number": voucher.voucherNumber || "N/A",
            "Requestor": voucher.requestor || "",
            "Company": voucher.company || "",
            "Date": voucher.date || "",
            "Paid To": voucher.paidTo || "",
            "Amount": Number(voucher.amount) || 0,
            "Payment Mode": voucher.paymentMode || "",
            "Status": voucher.status || "Pending"
        };

    });

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Payment Vouchers"
    );

    XLSX.writeFile(
        workbook,
        "Payment_Vouchers_" + activeStatus + ".xlsx"
    );

}


// AUTHENTICATION AND ROLE CHECK

onAuthStateChanged(auth, async (user) => {

    if (!user) {
        window.location.href = "login.html";
        return;
    }

    try {

        const roleRef = doc(db, "user_roles", user.uid);
        const roleSnap = await getDoc(roleRef);

        isAdmin = roleSnap.exists() &&
            roleSnap.data().role === "admin";

        let voucherQuery;

        if (isAdmin) {

            voucherQuery = collection(db, "payment_vouchers");

        } else {

            voucherQuery = query(
                collection(db, "payment_vouchers"),
                where("userId", "==", user.uid)
            );

        }

        const querySnapshot = await getDocs(voucherQuery);

        allVouchers = [];

        querySnapshot.forEach((documentSnapshot) => {

            allVouchers.push({
                id: documentSnapshot.id,
                data: documentSnapshot.data()
            });

        });

        // SORT BY VOUCHER NUMBER - ASCENDING ORDER

        allVouchers.sort((a, b) => {

            const voucherA = a.data.voucherNumber || "";
            const voucherB = b.data.voucherNumber || "";

            return voucherA.localeCompare(
                voucherB,
                undefined,
                { numeric: true, sensitivity: "base" }
            );

        });

        // DISPLAY SELECTED STATUS

        if (activeStatus !== "All") {

            message.textContent =
                "Loading " + activeStatus + " vouchers...";

        }

        searchVouchers();

        console.log(
            "Logged in role:",
            isAdmin ? "Admin" : "Normal User"
        );

        console.log(
            "Selected Status:",
            activeStatus
        );

    } catch (error) {

        console.error("Loading Error:", error);

        message.textContent =
            "Error loading vouchers: " + error.message;

    }

});


// BUTTON EVENTS

searchBtn.addEventListener("click", searchVouchers);

clearSearchBtn.addEventListener("click", clearSearch);

exportExcelBtn.addEventListener("click", exportToExcel);


// ENTER KEY SEARCH

searchInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        searchVouchers();
    }

});
