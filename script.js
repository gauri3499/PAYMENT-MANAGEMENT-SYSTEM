
import { auth, db } from "./firebase.js";

import {
    collection,
    doc,
    getDoc,
    updateDoc,
    runTransaction,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

const paymentForm = document.getElementById("voucherForm");
const message = document.getElementById("message");

const params = new URLSearchParams(window.location.search);
const editVoucherId = params.get("id");

let existingVoucherNumber = "";
let editDataLoaded = !editVoucherId;

// Preserve existing admin approval information
let existingApprovalData = {
    approvedBy: "",
    approvalDate: null
};


// FORMAT APPROVAL DATE

function formatApprovalDate(value) {

    if (!value) return "";

    let date;

    if (typeof value.toDate === "function") {
        date = value.toDate();
    } else {
        date = new Date(value);
    }

    if (isNaN(date.getTime())) return "";

    return date.toLocaleDateString("en-IN");

}


// LOAD EXISTING VOUCHER

async function loadVoucherForEdit(voucherId) {

    try {

        const voucherRef = doc(db, "payment_vouchers", voucherId);
        const voucherSnap = await getDoc(voucherRef);

        if (!voucherSnap.exists()) {
            message.textContent = "Voucher not found.";
            return;
        }

        const voucher = voucherSnap.data();

        existingVoucherNumber = voucher.voucherNumber || "";

        // Preserve admin approval information
        existingApprovalData = {
            approvedBy: voucher.approvedBy || "",
            approvalDate: voucher.approvalDate || null
        };

        const fields = {

            voucherNumber: existingVoucherNumber,
            requestor: voucher.requestor,
            company: voucher.company,
            date: voucher.date,
            site: voucher.site,
            paidTo: voucher.paidTo,
            purpose: voucher.purpose,
            amount: voucher.amount,
            bankHolder: voucher.bankHolder,
            accountNo: voucher.accountNo,
            ifsc: voucher.ifsc,
            branch: voucher.branch,
            checkedBy: voucher.checkedBy,
            checkedDate: voucher.checkedDate

        };

        for (const id in fields) {

            const element = document.getElementById(id);

            if (element) {
                element.value = fields[id] ?? "";
            }

        }

        const paymentMode = document.querySelector(
            `input[name="paymentMode"][value="${voucher.paymentMode}"]`
        );

        if (paymentMode) {
            paymentMode.checked = true;
        }

        editDataLoaded = true;

        const submitButton = paymentForm.querySelector(
            'button[type="submit"]'
        );

        submitButton.textContent = "Update Voucher";

        message.textContent =
            "Edit Mode: Existing voucher loaded successfully.";

    } catch (error) {

        console.error(error);

        message.textContent =
            "Error loading voucher: " + error.message;

    }

}


// CHECK LOGIN

onAuthStateChanged(auth, async (user) => {

    if (!user) {

        window.location.href = "login.html";
        return;

    }

    if (editVoucherId) {
        await loadVoucherForEdit(editVoucherId);
    }

});


// SUBMIT VOUCHER

paymentForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const submitButton = paymentForm.querySelector(
        'button[type="submit"]'
    );

    if (!editDataLoaded) {

        message.textContent =
            "Please wait, voucher data is loading.";

        return;

    }

    submitButton.disabled = true;

    try {

        const selectedPaymentMode = document.querySelector(
            'input[name="paymentMode"]:checked'
        );

        if (!selectedPaymentMode) {
            throw new Error("Please select Payment Mode.");
        }

        // USER-ENTERED VOUCHER INFORMATION

        const voucherData = {

            requestor: document.getElementById("requestor").value,
            company: document.getElementById("company").value,
            date: document.getElementById("date").value,
            site: document.getElementById("site").value,
            paidTo: document.getElementById("paidTo").value,
            purpose: document.getElementById("purpose").value,
            amount: Number(document.getElementById("amount").value),

            paymentMode: selectedPaymentMode.value,

            bankHolder: document.getElementById("bankHolder").value,
            accountNo: document.getElementById("accountNo").value,
            ifsc: document.getElementById("ifsc").value,
            branch: document.getElementById("branch").value,

            checkedBy: document.getElementById("checkedBy").value,
            checkedDate: document.getElementById("checkedDate").value

        };

        let voucherNumber = "";
        let docRef;


        // EDIT EXISTING VOUCHER

        if (editVoucherId) {

            docRef = doc(db, "payment_vouchers", editVoucherId);

            voucherNumber = existingVoucherNumber;

            // Do not update approvedBy or approvalDate here.
            // Existing admin approval information remains unchanged.

            await updateDoc(docRef, {

                ...voucherData,
                updatedAt: serverTimestamp()

            });

            message.textContent =
                "Voucher updated successfully!";

        }


        // CREATE NEW VOUCHER

        else {

            // const year = new Date().getFullYear();
            const year = 2027;

            const counterRef = doc(
                db,
                "voucher_counters",
                String(year)
            );

            docRef = doc(collection(db, "payment_vouchers"));

            await runTransaction(db, async (transaction) => {

                const counterSnap = await transaction.get(counterRef);

                const currentCount = counterSnap.exists()
                    ? Number(counterSnap.data().count) || 0
                    : 0;

                const nextCount = currentCount + 1;

                voucherNumber = "PV-" + year + "-" +
                    String(nextCount).padStart(3, "0");

                transaction.set(counterRef, {
                    count: nextCount
                });

                transaction.set(docRef, {

                    ...voucherData,

                    voucherNumber: voucherNumber,

                    status: "Pending",

                    // Approval information is controlled by Admin
                    approvedBy: "",
                    approvalDate: null,

                    userId: auth.currentUser.uid,
                    userEmail: auth.currentUser.email,

                    createdAt: serverTimestamp()

                });

            });

            message.textContent =
                "Voucher saved successfully! Status: Pending";

        }


        // UPDATE VOUCHER PREVIEW

        const previewFields = {

            vVoucherNumber: voucherNumber,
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

            vApprovedBy: existingApprovalData.approvedBy,
            vApprovedDate: formatApprovalDate(
                existingApprovalData.approvalDate
            )

        };

        document.getElementById("voucherNumber").value =
            voucherNumber;

        for (const id in previewFields) {

            const element = document.getElementById(id);

            if (element) {
                element.textContent = previewFields[id] ?? "";
            }

        }

        document.getElementById("voucherPreview").style.display =
            "block";

        paymentForm.style.display = "none";

        submitButton.disabled = false;

    } catch (error) {

        console.error("Firestore Error:", error);

        message.textContent =
            "Error saving voucher: " + error.message;

        submitButton.disabled = false;

    }

});
