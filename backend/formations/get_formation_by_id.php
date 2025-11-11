<?php

require_once '../cros_headers.php';
require_once '../db_connect.php';

$id = intval($_GET['id']);
$query = "SELECT f.*, u.nom as formateur_nom,
            (SELECT COUNT(*) FROM inscriptions i WHERE i.formation_id = f.id) as total_inscriptions
          FROM formations f
          LEFT JOIN utilisateurs u ON u.id = f.formateur_id
          WHERE f.id = $id LIMIT 1";
$result = $conn->query($query);

if ($row = $result->fetch_assoc()) {
    echo json_encode([
        "success" => true,
        "data" => $row
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Formation introuvable"
    ]);
}
?>

















