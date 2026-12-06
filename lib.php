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
 * SCSS callbacks. The brand lives in scss/pre.scss (variables) and scss/post.scss (styles).
 *
 * @package    theme_raptor
 * @copyright  2026 RAPTOR / Cloud TAK
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

/**
 * Main SCSS: Boost's default preset, compiled with our variables (pre) and styles (post).
 *
 * @param theme_config $theme
 * @return string
 */
function theme_raptor_get_main_scss_content($theme) {
    global $CFG;
    return file_get_contents($CFG->dirroot . '/theme/boost/scss/preset/default.scss');
}

/**
 * Variables injected before Bootstrap/Boost so they win over Boost's !default values.
 *
 * @param theme_config $theme
 * @return string
 */
function theme_raptor_get_pre_scss($theme) {
    return file_get_contents(__DIR__ . '/scss/pre.scss');
}

/**
 * Styles appended after everything else.
 *
 * @param theme_config $theme
 * @return string
 */
function theme_raptor_get_extra_scss($theme) {
    return file_get_contents(__DIR__ . '/scss/post.scss');
}
