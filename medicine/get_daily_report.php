<?php
include 'db.php';

$sql = "SELECT 
            date,
            COUNT(id) as added,
            SUM(qty) as sold,
            SUM(total) as revenue
        FROM sales
        GROUP BY date
        ORDER BY date DESC";

$result = $conn->query($sql);

$data = [];

while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode($data);
?>