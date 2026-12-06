<?php
// Compiles theme_raptor's SCSS the way Moodle does and fails on any SCSS error or a suspiciously small result.
// Run inside the Moodle container through scripts/check_theme.sh.
define('CLI_SCRIPT', true);
require('/var/www/html/config.php');

$theme = core\output\theme_config::load('raptor');
ob_start();
$css = $theme->get_css_content();
$out = ob_get_clean();
$errors = preg_match_all('/Error while compiling SCSS[^\n]*/', $out, $m) ? $m[0] : [];
$size = strlen($css);
echo "size=$size errors=" . count($errors) . "\n";
foreach ($errors as $e) {
    echo "  $e\n";
}
exit(($errors || $size < 500000) ? 1 : 0);
