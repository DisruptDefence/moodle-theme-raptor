<?php
// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * RAPTOR theme: a Boost child theme with the TAK brand.
 *
 * @package    theme_raptor
 * @copyright  2026 RAPTOR
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

$plugin->component = 'theme_raptor';
$plugin->version   = 2026120700;  // 0.5.0: Cloud TAK app format across Moodle; post.scss split into scss/post/ partials.
$plugin->release   = '0.5.0';
$plugin->requires  = 2026100200;     // Moodle 5.3.
$plugin->maturity  = MATURITY_ALPHA;
$plugin->dependencies = ['theme_boost' => 2026100500];
