<?php
include 'db.php';

$name = $_POST['name'];
$category = $_POST['category'];
$batch = $_POST['batch'];
$quantity = $_POST['quantity'];
$expiry = $_POST['expiry'];
$price = $_POST['price'];
$date = date("Y-m-d");

$sql = "INSERT INTO medicines (name, category, batch, quantity, expiry, price, date)
        VALUES ('$name','$category','$batch','$quantity','$expiry','$price','$date')";

if ($conn->query($sql)) {
    echo "success";
} else {
    echo "error";
}
?>