/* ================= GLOBAL ================= */
let medicines = [];
let sales = [];
let userBill = [];
let currentUser = null;

/* ================= DATE ================= */
function getTodayDate() {
    return new Date().toISOString().split("T")[0];
}

/* ================= REGISTER ================= */
document.getElementById('registerForm').addEventListener('submit', e => {
    e.preventDefault();

    fetch("register.php", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `name=${regName.value}&email=${regEmail.value}&password=${regPassword.value}&role=${regRole.value}`
    })
    .then(res => res.text())
    .then(data => {
        alert(data === "success" ? "Registered Successfully!" : "Registration failed!");
    });
});

/* ================= LOGIN ================= */
document.getElementById('loginForm').addEventListener('submit', e => {
    e.preventDefault();

    fetch("login.php", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `email=${loginEmail.value}&password=${loginPassword.value}`
    })
    .then(res => res.json())
    .then(user => {
        if (user && user.id) {
            currentUser = user;
            showDashboard();
        } else {
            alert("Invalid login!");
        }
    });
});

/* ================= DASHBOARD ================= */
function showDashboard() {
    document.getElementById('authSection').style.display = "none";
    document.getElementById('mainDashboard').style.display = "block";

    applyPermissions();
    renderMedicines();
    renderSales();
}

/* ================= ROLE ================= */
function applyPermissions() {
    if (!currentUser) return;

    if (currentUser.role === "user") {
        document.getElementById("navSales").style.display = "none";
        document.getElementById("navReport").style.display = "none";
        document.getElementById("medicineForm").style.display = "none";
        document.getElementById("totalStock").parentElement.style.display = "none";
    } else {
        document.getElementById("navSales").style.display = "inline-block";
        document.getElementById("navReport").style.display = "inline-block";
        document.getElementById("medicineForm").style.display = "block";
        document.getElementById("totalStock").parentElement.style.display = "block";
    }
}

/* ================= LOGOUT ================= */
function logout() {
    location.reload();
}

/* ================= SECTION SWITCH (FIXED) ================= */
function showSection(id) {

    document.querySelectorAll('.section').forEach(s => s.style.display = "none");
    document.getElementById(id).style.display = "block";

    if (id === "sales") {
        renderSales();
    }

    if (id === "dailyReport") {
        renderDailyReport();
    }
}

/* ================= ADD MEDICINE ================= */
document.getElementById('medicineForm').addEventListener('submit', e => {
    e.preventDefault();

    fetch("add_medicine.php", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `name=${medicineName.value}&category=${category.value}&batch=${batch.value}&quantity=${quantity.value}&expiry=${expiry.value}&price=${price.value}`
    })
    .then(res => res.text())
    .then(() => {
        renderMedicines();
    });
});

/* ================= LOAD MEDICINES ================= */
function renderMedicines() {

    fetch("get_medicines.php")
    .then(res => res.json())
    .then(data => {

        medicines = data;

        let tbody = document.getElementById("medicineList");
        tbody.innerHTML = "";

        let total = 0;

        medicines.forEach((m, i) => {

            total += Number(m.quantity);

            tbody.innerHTML += `
            <tr>
                <td>${m.name}</td>
                <td>${m.category}</td>
                <td>${m.batch}</td>
                <td>${currentUser.role === "admin" ? m.quantity : "Available"}</td>
                <td>${m.expiry}</td>
                <td>${m.price}</td>
                <td>
                    ${currentUser.role === "admin"
                        ? `<button onclick="deleteMed(${m.id})">Delete</button>`
                        : `<button onclick="selectMedicine(${i})">Buy</button>`}
                </td>
            </tr>`;
        });

        if (currentUser.role === "admin") {
            document.getElementById("totalStock").innerText = total;
        }

        updateUserSaleOptions();
    });
}

/* ================= DELETE MED ================= */
function deleteMed(id) {
    fetch("delete_medicine.php?id=" + id)
    .then(() => renderMedicines());
}

/* ================= SELECT MED ================= */
function selectMedicine(i) {

    document.querySelectorAll('.section').forEach(s => s.style.display = "none");
    document.getElementById('userBuy').style.display = "block";

    userSaleMedicine.value = i;
}

/* ================= USER OPTIONS ================= */
function updateUserSaleOptions() {

    let select = document.getElementById("userSaleMedicine");
    select.innerHTML = "";

    medicines.forEach((m, i) => {
        select.innerHTML += `<option value="${i}">${m.name}</option>`;
    });
}

/* ================= USER BILL ================= */
document.getElementById('userSalesForm').addEventListener('submit', e => {
    e.preventDefault();

    let i = userSaleMedicine.value;
    let qty = Number(userSaleQuantity.value);

    if (qty > medicines[i].quantity) {
        alert("Not enough stock!");
        return;
    }

    let total = qty * medicines[i].price;

    userBill = [{
        index: medicines[i].id,
        name: medicines[i].name,
        qty,
        price: medicines[i].price,
        total
    }];

    renderUserBill();
});

/* ================= BILL VIEW ================= */
function renderUserBill() {

    let body = document.getElementById("userBillBody");
    body.innerHTML = "";

    let total = 0;

    userBill.forEach(c => {

        total += c.total;

        body.innerHTML += `
        <tr>
            <td>${c.name}</td>
            <td>${c.qty}</td>
            <td>${c.price}</td>
            <td>${c.total}</td>
        </tr>`;
    });

    document.getElementById("userBillTotal").innerText = total;
}

/* ================= CONFIRM BUY ================= */
function confirmUserSale() {

    if (userBill.length === 0) {
        alert("No item selected!");
        return;
    }

    let item = userBill[0];

    fetch("buy_medicine.php", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `id=${item.index}&qty=${item.qty}&user=${currentUser.name}`
    })
    .then(res => res.text())
    .then(() => {

        userBill = [];

        document.getElementById("userBillBody").innerHTML = "";
        document.getElementById("userBillTotal").innerText = "0";

        renderMedicines();
        renderSales();

        alert("Purchase Successful!");
    });
}

/* ================= SALES ================= */
function renderSales() {

    fetch("get_sales.php")
    .then(res => res.json())
    .then(data => {

        sales = data;

        let body = document.getElementById("salesHistory");
        body.innerHTML = "";

        sales.forEach(s => {
            body.innerHTML += `
            <tr>
                <td>${s.invoice}</td>
                <td>${s.date}</td>
                <td>${s.total}</td>
                <td>-</td>
            </tr>`;
        });
    });
}

/* ================= DAILY REPORT (FIXED) ================= */
function renderDailyReport() {

    fetch("get_daily_report.php")
    .then(res => res.json())
    .then(data => {

        let body = document.getElementById("dailyReportBody");
        body.innerHTML = "";

        data.forEach(row => {

            body.innerHTML += `
            <tr>
                <td>${row.date}</td>
                <td>${row.added || 0}</td>
                <td>${row.sold || 0}</td>
                <td>${row.revenue || 0}</td>
            </tr>`;
        });
    });
}