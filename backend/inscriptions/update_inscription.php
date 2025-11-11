<?php
require_once '../cros_headers.php';
require_once '../db_connect.php';

$input = json_decode(file_get_contents('php://input'), true);
$id = intval($input["id"]);
$statut = $conn->real_escape_string($input["statut"]);

$sql = "UPDATE inscriptions SET statut='$statut' WHERE id=$id";
if ($conn->query($sql)) {
    echo json_encode([
        "success" => true,
        "message" => "Inscription mise à jour."
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Erreur lors de la mise à jour."
    ]);
}
?>
