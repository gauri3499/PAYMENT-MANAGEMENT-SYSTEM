
import { auth, db } from "./firebase.js";

import {
    collection,
    getDocs,
    doc,
    getDoc,
    updateDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

const tableBody = document.getElementById("approvalTableBody");
const message = document.getElementById("approvalMessage");


// Check Admin Login
onAuthStateChanged(auth, async (user) => {

    if (!user) {
        window.location.href = "login.html";
        return;
    }

    try {

        const roleRef = doc(db, "user_roles", user.uid);
        const roleSnap = await getDoc(roleRef);

        if (!roleSnap.exists() || roleSnap.data().role !== "admin") {

            message.textContent = "Access Denied! Admin only.";
            tableBody.innerHTML = "";

            return;
        }

        loadPendingVouchers();

    } catch (error) {

        console.error(error);

        message.textContent =
            "Error checking Admin access: " + error.message;

    }

});


// Load Pending Vouchers
async function loadPendingVouchers() {

    try {

        message.textContent = "Loading pending vouchers...";

        tableBody.innerHTML = "";

        const snapshot = await getDocs(
            collection(db, "payment_vouchers")
        );

        let pendingCount = 0;

        snapshot.forEach((voucherDoc) => {

            const voucher = voucherDoc.data();

            if (voucher.status === "Pending") {

                pendingCount++;

                const row = document.createElement("tr");

                row.innerHTML = `
                    <td>${voucher.voucherNumber || ""}</td>
                    <td>${voucher.date || ""}</td>
                    <td>${voucher.requestor || ""}</td>
                    <td>${voucher.paidTo || ""}</td>
                    <td>₹ ${voucher.amount || 0}</td>
                    <td>${voucher.purpose || ""}</td>

                    <td>
                        <button
                            class="approve-btn"
                            data-id="${voucherDoc.id}"
                            data-action="Approved">
                            Approve
                        </button>

                        <button
                            class="reject-btn"
                            data-id="${voucherDoc.id}"
                            data-action="Rejected">
                            Reject
                        </button>
                    </td>
                `;

                tableBody.appendChild(row);

            }

        });

        if (pendingCount === 0) {

            message.textContent = "No Pending Vouchers Found.";

        } else {

            message.textContent =
                pendingCount + " Pending Voucher(s) Found.";

        }

    } catch (error) {

        console.error(error);

        message.textContent =
            "Error loading vouchers: " + error.message;

    }

}


// Approve / Reject Button
tableBody.addEventListener("click", async (event) => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const voucherId = button.dataset.id;
    const newStatus = button.dataset.action;

    const user = auth.currentUser;

    if (!user) return;

    const confirmAction = confirm(
        "Are you sure you want to " + newStatus + " this voucher?"
    );

    if (!confirmAction) return;

    try {

        button.disabled = true;

        const voucherRef = doc(
            db,
            "payment_vouchers",
            voucherId
        );

        let updateData = {};

        if (newStatus === "Approved") {

            updateData = {
                status: "Approved",
                approvedBy: user.email,
                approvalDate: serverTimestamp(),
                updatedAt: serverTimestamp()
            };

        } else if (newStatus === "Rejected") {

            updateData = {
                status: "Rejected",
                rejectedBy: user.email,
                rejectionDate: serverTimestamp(),
                updatedAt: serverTimestamp()
            };

        }

        await updateDoc(voucherRef, updateData);

        alert("Voucher " + newStatus + " successfully!");

        loadPendingVouchers();

    } catch (error) {

        console.error(error);

        alert("Approval Error: " + error.message);

        button.disabled = false;

    }

});
