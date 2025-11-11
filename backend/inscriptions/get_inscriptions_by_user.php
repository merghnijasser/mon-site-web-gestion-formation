<?php
require_once '../cros_headers.php';
require_once '../db_connect.php';

$utilisateur_id = intval($_GET["utilisateur_id"]);
$sql = "SELECT i.*, 
  u.nom as apprenant_nom, u.email,
  f.titre as formation_titre, f.description, f.duree, f.niveau, f.prix,
  uf.nom as formateur_nom, uf.email as formateur_email
  FROM inscriptions i
  LEFT JOIN utilisateurs u ON i.utilisateur_id = u.id
  LEFT JOIN formations f ON i.formation_id = f.id
  LEFT JOIN utilisateurs uf ON f.formateur_id = uf.id
  WHERE i.utilisateur_id = $utilisateur_id";
$result = $conn->query($sql);
$data = [];
while ($row = $result->fetch_assoc()) $data[] = $row;
echo json_encode([
    "success" => true,
    "data" => $data,
    "count" => count($data)
]);
?>
