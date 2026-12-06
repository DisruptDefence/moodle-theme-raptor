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

namespace theme_raptor\output;

/**
 * Uses the theme's own RAPTOR Domestic Platform logo (round badge: full for the login panel, flat for the navbar) unless a site admin uploaded one
 * (Site administration > Appearance > Logos), so the brand works with no setup.
 *
 * @package    theme_raptor
 * @copyright  2026 RAPTOR / Cloud TAK
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class core_renderer extends \theme_boost\output\core_renderer {

    #[\Override]
    public function get_logo_url($maxwidth = null, $maxheight = 200) {
        return parent::get_logo_url($maxwidth, $maxheight) ?: $this->image_url('raptor-dom', 'theme_raptor');
    }

    #[\Override]
    public function get_compact_logo_url($maxwidth = 300, $maxheight = 300) {
        return parent::get_compact_logo_url($maxwidth, $maxheight) ?: $this->image_url('raptor-dom-flat', 'theme_raptor');
    }

    #[\Override]
    public function should_display_navbar_logo() {
        return true;
    }
}
