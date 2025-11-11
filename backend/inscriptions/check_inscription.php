<?php
require_once '../cros_headers.php';
require_once '../db_connect.php';

$utilisateur_id = intval($_GET["utilisateur_id"]);
$formation_id = intval($_GET["formation_id"]);
$sql = "SELECT * FROM inscriptions WHERE utilisateur_id = $utilisateur_id AND formation_id = $formation_id LIMIT 1";
$result = $conn->query($sql);
if ($row = $result->fetch_assoc()) {
    echo json_encode([
        "success" => true,
        "exists" => true,
        "inscription" => $row
    ]);
} else {
    echo json_encode([
        "success" => true,
        "exists" => false
    ]);
}
?>
