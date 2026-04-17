<?php
include 'db.php';

$id = $_POST['id'];
$qty = $_POST['qty'];
$user = $_POST['user'];

$date = date("Y-m-d");

// get medicine
$res = $conn->query("SELECT * FROM medicines WHERE id=$id");
$med = $res->fetch_assoc();

$newQty = $med['quantity'] - $qty;
$total = $qty * $med['price'];

$conn->query("UPDATE medicines SET quantity=$newQty WHERE id=$id");

$invoice = "INV-" . time();

$conn->query("INSERT INTO sales (invoice, name, qty, total, user, date)
VALUES ('$invoice','".$med['name']."','$qty','$total','$user','$date')");

echo "success";
?>