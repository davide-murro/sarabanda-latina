<?php
require("../config/config.php");


$user = $_SESSION["sarabandalatina_user"];


$response = [];
$response["status"] = false;
$response["response"] = '';


$params = [$user["livelloinizio"], $user["livellofine"]];
$sql = "SELECT * 
		FROM tabella_file 
		WHERE livello >= ? AND livello <= ? 
		ORDER BY id DESC";
require("query.php");

if (!empty($rows)) {
	$response = [];
	$response["status"] = true;
	$response["response"] = $rows;
} else {
	$response = [];
	$response["status"] = false;
	$response["response"] = 'Nessun file disponibile!';
}


echo json_encode($response, JSON_NUMERIC_CHECK);

?>