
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

const params = new URLSearchParams(window.location.search);
const voucherId = params.get("id");

const editButton = document.getElementById("editVoucherBtn");
const downloadPdfBtn = document.getElementById("downloadPdfBtn");


// FORMAT FIRESTORE DATE
function formatDate(value) {

    if (!value) return "";

    let date;

    if (typeof value.toDate === "function") {
        date = value.toDate();
    } else {
        date = new Date(value);
    }

    if (isNaN(date.getTime())) return "";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });
}


// EDIT VOUCHER
if (editButton) {

    editButton.addEventListener("click", () => {

        window.location.href =
            "voucher.html?id=" + encodeURIComponent(voucherId);

    });

}


// LOAD VOUCHER DETAILS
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

        const isApproved = voucher.status === "Approved";

        const fields = {

            dVoucherNumber: voucher.voucherNumber || "N/A",

            dRequestor: voucher.requestor || "",
            dCompany: voucher.company || "",
            dDate: voucher.date || "",
            dSite: voucher.site || "",
            dPaidTo: voucher.paidTo || "",
            dPurpose: voucher.purpose || "",

            dAmount: "₹ " + Number(voucher.amount || 0).toLocaleString("en-IN"),

            dPaymentMode: voucher.paymentMode || "",
            dBankHolder: voucher.bankHolder || "",
            dAccountNo: voucher.accountNo || "",
            dIFSC: voucher.ifsc || "",
            dBranch: voucher.branch || "",

            dCheckedBy: voucher.checkedBy || "",
            dCheckedDate: voucher.checkedDate || "",

            dApprovedBy: isApproved ? (voucher.approvedBy || "") : "",

            dApprovedDate: isApproved
                ? formatDate(voucher.approvalDate)
                : ""

        };


        for (const id in fields) {

            const element = document.getElementById(id);

            if (element) {

                element.textContent = fields[id];

            }

        }


        details.style.display = "block";

        message.textContent =
            "Voucher details loaded successfully!";


    } catch (error) {

        console.error(error);

        message.textContent =
            "Error: " + error.message;

    }

});


// DOWNLOAD VOUCHER AS PDF
if (downloadPdfBtn) {

    downloadPdfBtn.addEventListener("click", async () => {

        if (typeof html2pdf === "undefined") {

            alert("PDF library not loaded. Please refresh the page.");
            return;

        }

        const voucherNumber =
            document.getElementById("dVoucherNumber").textContent.trim();

        const filename =
            (voucherNumber || "Payment_Voucher") + ".pdf";

        try {

            downloadPdfBtn.disabled = true;

            downloadPdfBtn.textContent = "Generating PDF...";

            details.classList.add("pdf-export-mode");

            const options = {

                margin: 8,

                filename: filename,

                image: {
                    type: "jpeg",
                    quality: 0.98
                },

                html2canvas: {
                    scale: 2,
                    useCORS: true,
                    scrollY: 0
                },

                jsPDF: {
                    unit: "mm",
                    format: "a4",
                    orientation: "portrait"
                },

                pagebreak: {
                    mode: ["avoid-all"]
                }

            };

            await html2pdf()
                .set(options)
                .from(details)
                .save();


        } catch (error) {

            console.error("PDF Error:", error);

            alert("PDF download failed: " + error.message);


        } finally {

            details.classList.remove("pdf-export-mode");

            downloadPdfBtn.disabled = false;

            downloadPdfBtn.textContent = "Download PDF";

        }

    });

}
