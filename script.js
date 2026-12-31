
import { auth, db } from "./firebase.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const paymentForm = document.getElementById("voucherForm");

paymentForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const submitButton = paymentForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;

    const voucherData = {

        requestor: document.getElementById("requestor").value,
        company: document.getElementById("company").value,
        date: document.getElementById("date").value,
        site: document.getElementById("site").value,
        paidTo: document.getElementById("paidTo").value,
        purpose: document.getElementById("purpose").value,
        amount: Number(document.getElementById("amount").value),

        paymentMode: document.querySelector(
            'input[name="paymentMode"]:checked'
        ).value,

        bankHolder: document.getElementById("bankHolder").value,
        accountNo: document.getElementById("accountNo").value,
        ifsc: document.getElementById("ifsc").value,
        branch: document.getElementById("branch").value,
        checkedBy: document.getElementById("checkedBy").value,
        checkedDate: document.getElementById("checkedDate").value,
        approvedBy: document.getElementById("approvedBy").value,
        approvedDate: document.getElementById("approvedDate").value,

        userId: auth.currentUser.uid,
        userEmail: auth.currentUser.email,
        createdAt: serverTimestamp()

    };

    try {

        // SAVE DATA IN FIRESTORE

        const docRef = await addDoc(
            collection(db, "payment_vouchers"),
            voucherData
        );

        // VOUCHER PREVIEW

        const previewFields = {

            vRequestor: voucherData.requestor,
            vCompany: voucherData.company,
            vDate: voucherData.date,
            vSite: voucherData.site,
            vPaidTo: voucherData.paidTo,
            vPurpose: voucherData.purpose,
            vAmount: "₹ " + voucherData.amount,
            vMode: voucherData.paymentMode,
            vBankHolder: voucherData.bankHolder,
            vAccount: voucherData.accountNo,
            vIFSC: voucherData.ifsc,
            vBranch: voucherData.branch,
            vCheckedBy: voucherData.checkedBy,
            vCheckedDate: voucherData.checkedDate,
            vApprovedBy: voucherData.approvedBy,
            vApprovedDate: voucherData.approvedDate

        };

        for (const id in previewFields) {

            document.getElementById(id).textContent =
                previewFields[id];

        }

        document.getElementById("voucherPreview").style.display = "block";

        paymentForm.style.display = "none";

        document.getElementById("message").textContent =
            "Voucher saved successfully! Document ID: " + docRef.id;

    }

    catch (error) {

        console.error("Firestore Error:", error);

        document.getElementById("message").textContent =
            "Error saving voucher: " + error.message;

        submitButton.disabled = false;

    }

});
