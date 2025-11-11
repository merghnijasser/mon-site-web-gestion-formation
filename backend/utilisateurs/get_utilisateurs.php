<?php
require_once '../cros_headers.php';
require_once '../db_connect.php';

// Récupère tous les utilisateurs sauf les admins
$sql = "SELECT u.*, 
           (SELECT COUNT(*) FROM formations f WHERE f.formateur_id = u.id) as formations_count
        FROM utilisateurs u WHERE role != 'admin'";
$result = $conn->query($sql);

$data = [];
while ($row = $result->fetch_assoc()) {
    unset($row['password']); // Sécurité : Retirer mot de passe de la réponse
    $data[] = $row;
}

echo json_encode([
    "success" => true,
    "data" => $data,
    "count" => count($data)
]);
?>