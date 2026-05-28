<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

function getRegionName($label, $csvFile) {
    if (!file_exists($csvFile)) return "CSV not found";

    if (($handle = fopen($csvFile, "r")) !== false) {
        fgetcsv($handle);
        while (($row = fgetcsv($handle)) !== false) {
            $rh = trim($row[2]);
            $lh = trim($row[3]);
            if ($label == $rh || $label == $lh) {
                fclose($handle);
                return $row[1];
            }
        }
        fclose($handle);
    }
    return "Unknown region";
}

function getAtlasLabel($x, $y, $z) {
    $cmd = '/opt/rasdaman/bin/rasql -q ' .
        escapeshellarg("select c[$x,$y,$z] from atlas_test as c") .
        ' --out string --user rasadmin --passwd rasadmin 2>&1';

    $output = shell_exec($cmd);

    if (preg_match('/Result element 1:\s*([0-9]+)/', $output, $m)) {
        return (int)$m[1];
    }
    return null;
}

$x = $_GET['x'] ?? null;
$y = $_GET['y'] ?? null;
$z = $_GET['z'] ?? null;

$label = null;
$region = null;

if ($x !== null && $y !== null && $z !== null) {
    $label = getAtlasLabel($x, $y, $z);
    if ($label !== null) {
        $region = getRegionName($label, "/home/mitadic/braincube_manual_import/data/CerebrA_LabelDetails.csv");
    }
}
?>

<!DOCTYPE html>
<html>
<body>

<h2>Atlas Lookup</h2>

<form method="get">
X: <input name="x"><br>
Y: <input name="y"><br>
Z: <input name="z"><br>
<button type="submit">Lookup</button>
</form>

<?php if ($label !== null): ?>
<p>Label: <?= $label ?></p>
<p>Region: <?= $region ?></p>
<?php endif; ?>

</body>
</html>
