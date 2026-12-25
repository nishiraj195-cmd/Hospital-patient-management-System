
const API_URL = "http://127.0.0.1:5000/api/billing";

const billingForm = document.getElementById("billingForm");
const billingTable = document.getElementById("billingTable");
const totalBills = document.getElementById("totalBills");
const submitButton = document.getElementById("submitButton");

let bills = [];
let editBillId = null;


// LOAD BILLS FROM DATABASE
async function loadBills() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Could not load bills");
        }

        bills = await response.json();
        displayBills();

    } catch (error) {
        console.error(error);
        alert("Unable to connect to the billing backend.");
    }
}


// DISPLAY ALL BILLS
function displayBills() {
    billingTable.innerHTML = "";
    totalBills.textContent = bills.length;

    bills.forEach(function(bill) {
        const row = document.createElement("tr");

        const values = [
            "BILL" + bill.id,
            bill.patientName,
            bill.patientId,
            bill.billDate,
            bill.service,
            "₹" + Number(bill.amount).toFixed(2),
            bill.paymentMethod,
            bill.paymentStatus
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", function() {
            editBill(bill.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {
            deleteBill(bill.id);
        });

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        billingTable.appendChild(row);
    });
}


// ADD OR UPDATE A BILL
billingForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const bill = {
        patientName: document.getElementById("patientName").value.trim(),
        patientId: document.getElementById("patientId").value.trim(),
        billDate: document.getElementById("billDate").value,
        service: document.getElementById("service").value.trim(),
        amount: Number(document.getElementById("amount").value),
        paymentMethod: document.getElementById("paymentMethod").value,
        paymentStatus: document.getElementById("paymentStatus").value
    };

    if (
        !bill.patientName ||
        !bill.patientId ||
        !bill.service ||
        !bill.billDate ||
        !bill.paymentMethod ||
        !bill.paymentStatus ||
        !Number.isFinite(bill.amount) ||
        bill.amount <= 0
    ) {
        alert("Please enter valid details in all fields.");
        return;
    }

    try {
        let response;

        if (editBillId !== null) {
            response = await fetch(`${API_URL}/${editBillId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(bill)
            });
        } else {
            response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(bill)
            });
        }

        if (!response.ok) {
            throw new Error("Could not save bill");
        }

        alert(editBillId !== null
            ? "Bill updated successfully!"
            : "Bill added successfully!");

        billingForm.reset();
        editBillId = null;
        submitButton.textContent = "Add Bill";

        await loadBills();

    } catch (error) {
        console.error(error);
        alert("Unable to save bill. Please check the backend.");
    }
});


// EDIT A BILL
function editBill(id) {
    const bill = bills.find(function(item) {
        return item.id === id;
    });

    if (!bill) return;

    document.getElementById("patientName").value = bill.patientName;
    document.getElementById("patientId").value = bill.patientId;
    document.getElementById("billDate").value = bill.billDate;
    document.getElementById("service").value = bill.service;
    document.getElementById("amount").value = bill.amount;
    document.getElementById("paymentMethod").value = bill.paymentMethod;
    document.getElementById("paymentStatus").value = bill.paymentStatus;

    editBillId = id;
    submitButton.textContent = "Update Bill";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// DELETE A BILL
async function deleteBill(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this bill?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Could not delete bill");
        }

        if (editBillId === id) {
            billingForm.reset();
            editBillId = null;
            submitButton.textContent = "Add Bill";
        }

        alert("Bill deleted successfully!");

        await loadBills();

    } catch (error) {
        console.error(error);
        alert("Unable to delete bill.");
    }
}


// LOGOUT
function logout() {
    const confirmLogout = confirm("Are you sure you want to logout?");

    if (confirmLogout) {
        window.location.href = "index.html";
    }
}


// LOAD BILLS WHEN PAGE OPENS
loadBills();
