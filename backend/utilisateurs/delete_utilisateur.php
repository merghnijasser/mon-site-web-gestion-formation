<?php
require_once '../cros_headers.php';
require_once '../db_connect.php';

$input = json_decode(file_get_contents('php://input'), true);
$id = intval($input['id']);

$sql = "DELETE FROM utilisateurs WHERE id = $id";

if ($conn->query($sql)) {
    echo json_encode([
        "success" => true,
        "message" => "Utilisateur supprimé avec succès."
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Erreur lors de la suppression."
    ]);
}
?>