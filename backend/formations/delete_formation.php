<?php
require_once '../cros_headers.php';
require_once '../db_connect.php';

$input = json_decode(file_get_contents('php://input'), true);
$id = intval($input['id']);

$query = "DELETE FROM formations WHERE id = $id";

if ($conn->query($query)) {
    echo json_encode([
        "success" => true,
        "message" => "Formation supprimée avec succès"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Erreur lors de la suppression."
    ]);
}
  ?>  