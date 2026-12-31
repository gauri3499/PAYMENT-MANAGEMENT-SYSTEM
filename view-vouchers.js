
import { auth, db } from "./firebase.js";

import {
    collection,
    getDocs,
    deleteDoc,
    doc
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
            voucher.voucherNumber || "N/A",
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


        // ACTION BUTTONS

        const actionCell = document.createElement("td");


        // VIEW DETAILS BUTTON

        const viewButton = document.createElement("button");

        viewButton.textContent = "View Details";

        viewButton.addEventListener("click", () => {

            window.location.href =
                "voucher-details.html?id=" + encodeURIComponent(voucherId);

        });

        actionCell.appendChild(viewButton);


        // DELETE BUTTON

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.classList.add("delete-btn");

        deleteButton.addEventListener("click", async () => {

            const confirmDelete = confirm(
                "Are you sure you want to delete this voucher?"
            );

            if (!confirmDelete) {
                return;
            }

            try {

                await deleteDoc(
                    doc(db, "payment_vouchers", voucherId)
                );

                // Remove deleted voucher from local array

                allVouchers = allVouchers.filter(
                    item => item.id !== voucherId
                );

                // Refresh displayed vouchers

                const searchValue = searchInput.value.trim();

                if (searchValue !== "") {
                    searchVouchers();
                } else {
                    displayVouchers(allVouchers);
                }

                searchMessage.textContent =
                    "Voucher deleted successfully!";

            } catch (error) {

                console.error("Delete Error:", error);

                message.textContent =
                    "Error deleting voucher: " + error.message;

            }

        });

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        tableBody.appendChild(row);

    });

    message.textContent =
        "Showing " + vouchers.length + " voucher(s).";

}


// SEARCH FUNCTION

function searchVouchers() {

    const searchValue = searchInput.value.trim().toLowerCase();

    if (searchValue === "") {

        displayVouchers(allVouchers);

        searchMessage.textContent =
            "Please enter something to search.";

        return;

    }

    const filteredVouchers = allVouchers.filter((item) => {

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

// EXPORT VOUCHERS TO EXCEL

function exportToExcel() {

    if (allVouchers.length === 0) {
        alert("No vouchers available to export!");
        return;
    }

    const excelData = allVouchers.map((item) => {

        const voucher = item.data;

        return {
            "Voucher Number": voucher.voucherNumber || "N/A",
            "Requestor": voucher.requestor || "",
            "Company": voucher.company || "",
            "Date": voucher.date || "",
            "Paid To": voucher.paidTo || "",
            "Amount": Number(voucher.amount) || 0,
            "Payment Mode": voucher.paymentMode || ""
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
        "Payment_Vouchers.xlsx"
    );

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
exportExcelBtn.addEventListener("click", exportToExcel);

// ENTER KEY SEARCH

searchInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {

        searchVouchers();

    }

});
