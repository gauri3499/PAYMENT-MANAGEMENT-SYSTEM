
import { auth, db } from "./firebase.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

const message = document.getElementById("detailsMessage");
const details = document.getElementById("voucherDetails");

// Get Voucher ID from URL
const params = new URLSearchParams(window.location.search);
const voucherId = params.get("id");

onAuthStateChanged(auth, async (user) => {

    if (!user) {
        window.location.href = "login.html";
        return;
    }

    if (!voucherId) {
        message.textContent = "Voucher ID is missing.";
        return;
    }

    try {

        const voucherRef = doc(db, "payment_vouchers", voucherId);
        const voucherSnap = await getDoc(voucherRef);

        if (!voucherSnap.exists()) {
            message.textContent = "Voucher not found.";
            return;
        }

        const voucher = voucherSnap.data();

        const fields = {
            dRequestor: voucher.requestor,
            dCompany: voucher.company,
            dDate: voucher.date,
            dSite: voucher.site,
            dPaidTo: voucher.paidTo,
            dPurpose: voucher.purpose,
            dAmount: "₹ " + voucher.amount,
            dPaymentMode: voucher.paymentMode,
            dBankHolder: voucher.bankHolder,
            dAccountNo: voucher.accountNo,
            dIFSC: voucher.ifsc,
            dBranch: voucher.branch,
            dCheckedBy: voucher.checkedBy,
            dCheckedDate: voucher.checkedDate,
            dApprovedBy: voucher.approvedBy,
            dApprovedDate: voucher.approvedDate
        };

        for (const id in fields) {
            document.getElementById(id).textContent =
                fields[id] ?? "";
        }

        // details.style.display = "block";
        // message.textContent = "Voucher details loaded successfully!";

        details.style.display = "block";
        message.textContent = "Voucher details loaded successfully!";

        setTimeout(() => {
        window.dispatchEvent(new Event("voucher-loaded"));
        }, 300);

    } catch (error) {

        console.error(error);
        message.textContent = "Error: " + error.message;

    }

});
