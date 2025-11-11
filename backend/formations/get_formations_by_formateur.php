<?php
require_once '../cros_headers.php';
require_once '../db_connect.php';

$formateur_id = intval($_GET['formateur_id']);
$query = "SELECT f.*, u.nom as formateur_nom,
             (SELECT COUNT(*) FROM inscriptions i WHERE i.formation_id = f.id) as total_inscriptions
          FROM formations f
          LEFT JOIN utilisateurs u ON u.id = f.formateur_id
          WHERE f.formateur_id = $formateur_id";

$result = $conn->query($query);
$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode([
    "success" => true,
    "data" => $data,
    "count" => count($data)
]);
?>