
// MEDICARE - APPOINTMENTS MODULE

const API_URL = "http://127.0.0.1:5000/api/appointments";

let appointments = [];
let editId = null;


// LOAD APPOINTMENTS FROM DATABASE
async function loadAppointments() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load appointments");
        }

        appointments = await response.json();
        displayAppointments();

    } catch (error) {
        console.error("Error:", error);
        alert("Could not connect to MediCare backend. Please check Flask.");
    }
}


// DISPLAY APPOINTMENTS
function displayAppointments() {

    const table = document.getElementById("appointmentTable");

    table.innerHTML = "";

    appointments.forEach((appointment) => {

        const statusClass = (appointment.status || "").toLowerCase();

        const row = document.createElement("tr");

        const values = [
            "APT" + appointment.id,
            appointment.patient,
            appointment.doctor,
            appointment.date,
            appointment.time,
            appointment.reason
        ];

        values.forEach((value) => {
            const cell = document.createElement("td");
            cell.textContent = value ?? "";
            row.appendChild(cell);
        });

        const statusCell = document.createElement("td");
        const statusSpan = document.createElement("span");

        statusSpan.className = "status " + statusClass;
        statusSpan.textContent = appointment.status;

        statusCell.appendChild(statusSpan);
        row.appendChild(statusCell);

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "action-btn edit-btn";

        editButton.addEventListener("click", function() {
            editAppointment(appointment.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "action-btn delete-btn";

        deleteButton.addEventListener("click", function() {
            deleteAppointment(appointment.id);
        });

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);
        table.appendChild(row);
    });

    document.getElementById("totalAppointments").textContent =
        "Total: " + appointments.length;
}


// ADD OR UPDATE APPOINTMENT
document.getElementById("appointmentForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const patient = document.getElementById("patientName").value.trim();
        const doctor = document.getElementById("doctorName").value.trim();
        const date = document.getElementById("appointmentDate").value;
        const time = document.getElementById("appointmentTime").value;
        const reason = document.getElementById("reason").value.trim();
        const status = document.getElementById("appointmentStatus").value;

        if (!patient || !doctor || !date || !time || !reason) {
            alert("Please fill all appointment details.");
            return;
        }

        const appointment = {
            patient,
            doctor,
            date,
            time,
            reason,
            status
        };

        try {
            const response = await fetch(
                editId
                    ? `${API_URL}/${editId}`
                    : API_URL,
                {
                    method: editId ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(appointment)
                }
            );

            if (!response.ok) {
                throw new Error("Unable to save appointment");
            }

            alert(editId
                ? "Appointment updated successfully!"
                : "Appointment added successfully!"
            );

            editId = null;

            document.getElementById("appointmentForm").reset();

            document.querySelector(".submit-btn").textContent =
                "Add Appointment";

            await loadAppointments();

        } catch (error) {
            console.error("Error:", error);
            alert("Could not save appointment. Please check Flask.");
        }
    });


// EDIT APPOINTMENT
function editAppointment(id) {

    const appointment = appointments.find(item => item.id === id);

    if (!appointment) return;

    document.getElementById("patientName").value = appointment.patient;
    document.getElementById("doctorName").value = appointment.doctor;
    document.getElementById("appointmentDate").value = appointment.date;
    document.getElementById("appointmentTime").value = appointment.time;
    document.getElementById("reason").value = appointment.reason;
    document.getElementById("appointmentStatus").value = appointment.status;

    editId = id;

    document.querySelector(".submit-btn").textContent =
        "Update Appointment";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// DELETE APPOINTMENT
async function deleteAppointment(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this appointment?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete appointment");
        }

        alert("Appointment deleted successfully!");

        await loadAppointments();

    } catch (error) {
        console.error("Error:", error);
        alert("Could not delete appointment. Please check Flask.");
    }
}


// LOGOUT
function logout() {

    const confirmLogout = confirm(
        "Are you sure you want to logout?"
    );

    if (confirmLogout) {
        window.location.href = "index.html";
    }
}


// INITIAL DISPLAY
loadAppointments();
