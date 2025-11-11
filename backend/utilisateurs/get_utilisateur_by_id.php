<?php
require_once '../cros_headers.php';
require_once '../db_connect.php';

$id = intval($_GET['id']);
$sql = "SELECT u.*, 
           (SELECT COUNT(*) FROM formations f WHERE f.formateur_id = u.id) as formations_count
        FROM utilisateurs u WHERE id = $id LIMIT 1";
$result = $conn->query($sql);

if ($row = $result->fetch_assoc()) {
    unset($row['password']);
    echo json_encode([
        "success" => true,
        "data" => $row
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Utilisateur introuvable"
    ]);
}
?>
