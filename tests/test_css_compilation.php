<?php
// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.

/**
 * CSS compilation validation tests for RAPTOR theme.
 *
 * Ensures SCSS compiles without errors and doesn't contain problematic selectors.
 *
 * @package    theme_raptor
 * @copyright  2026 RAPTOR
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 * @category   test
 */

namespace theme_raptor;

defined('MOODLE_INTERNAL') || die();

global $CFG;
require_once($CFG->dirroot . '/theme/raptor/lib.php');

/**
 * Test CSS compilation and validate SCSS doesn't break.
 *
 * @covers \theme_raptor
 */
class css_compilation_test extends \advanced_testcase {

    /**
     * Test that SCSS files don't contain unsupported selectors.
     */
    public function test_scss_no_unsupported_selectors(): void {
        global $CFG;

        $scss_files = [
            $CFG->dirroot . '/theme/raptor/scss/pre.scss',
            $CFG->dirroot . '/theme/raptor/scss/post.scss',
        ];

        $unsupported_patterns = [
            '/:has\s*\(/' => ':has() pseudo-class',
            '/:is\s*\(/' => ':is() pseudo-class',
            '/html::before/' => 'html::before pseudo-element',
            '/html::after/' => 'html::after pseudo-element',
        ];

        foreach ($scss_files as $file) {
            $this->assertFileExists($file, "SCSS file must exist: $file");
            $content = file_get_contents($file);

            foreach ($unsupported_patterns as $pattern => $description) {
                $matches = [];
                preg_match_all($pattern, $content, $matches, PREG_OFFSET_CAPTURE);

                if (!empty($matches[0])) {
                    $lines = [];
                    foreach ($matches[0] as $match) {
                        $offset = $match[1];
                        $line_number = substr_count(substr($content, 0, $offset), "\n") + 1;
                        $lines[] = $line_number;
                    }
                    $this->fail(
                        "Unsupported selector found: $description\n" .
                        "File: $file\n" .
                        "Lines: " . implode(', ', $lines) . "\n" .
                        "These selectors break SCSS compilation."
                    );
                }
            }
        }
    }

    /**
     * Test that CSS compiles without errors.
     *
     * @depends test_scss_no_unsupported_selectors
     */
    public function test_css_compiles(): void {
        global $CFG;

        // Clear any existing compiled CSS
        $theme_dir = $CFG->dirroot . '/theme/raptor';
        $style_dir = $theme_dir . '/style';

        if (is_dir($style_dir)) {
            // Remove old compiled CSS
            $files = glob($style_dir . '/*.css');
            foreach ($files as $file) {
                unlink($file);
            }
        }

        // Attempt to compile
        try {
            ob_start();
            theme_build_css_for_themes(['raptor']);
            $output = ob_get_clean();

            // Check that compiled CSS exists
            $this->assertTrue(
                is_dir($style_dir),
                "Style directory should exist after compilation: $style_dir"
            );

            $css_files = glob($style_dir . '/*.css');
            $this->assertNotEmpty(
                $css_files,
                "At least one CSS file should be compiled. Output: $output"
            );

            // Check that CSS files are not empty
            foreach ($css_files as $css_file) {
                $size = filesize($css_file);
                $this->assertGreaterThan(
                    1000,
                    $size,
                    "Compiled CSS should be substantial (> 1KB): $css_file"
                );
            }

        } catch (\Exception $e) {
            $this->fail("CSS compilation failed with exception: " . $e->getMessage());
        }
    }

    /**
     * Test that compiled CSS doesn't contain error markers.
     *
     * @depends test_css_compiles
     */
    public function test_compiled_css_has_no_errors(): void {
        global $CFG;

        $style_dir = $CFG->dirroot . '/theme/raptor/style';
        $css_files = glob($style_dir . '/*.css');

        $this->assertNotEmpty($css_files, "CSS files should exist");

        foreach ($css_files as $css_file) {
            $content = file_get_contents($css_file);

            // Check for SCSS compilation error markers
            $error_markers = [
                'Error:',
                'Fatal error',
                'Parse error',
                'Undefined',
            ];

            foreach ($error_markers as $marker) {
                $this->assertStringNotContainsString(
                    $marker,
                    $content,
                    "Compiled CSS should not contain error marker: $marker in $css_file"
                );
            }
        }
    }
}
