<?php
/**
 * Plugin Name: Proset V4 Internal UAT — Robots Override
 * Description: Forces noindex,nofollow,noarchive on /quote-request-v4-internal/ ONLY.
 *              Scoped to a single page slug. Zero effect on any other page or post.
 *              Created by task_build_quote_form_v4_internal_uat() (V4-E gate).
 * Version: 1.0.0
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

/**
 * Layer 1: WP core wp_robots filter — set noindex/nofollow/noarchive on the default robots tag.
 * Only fires when is_page('quote-request-v4-internal'). Other pages return $robots unchanged.
 */
add_filter( 'wp_robots', function( $robots ) {
	if ( is_singular( 'page' ) && is_page( 'quote-request-v4-internal' ) ) {
		$robots['noindex']   = true;
		$robots['nofollow']  = true;
		$robots['noarchive'] = true;
		unset( $robots['index'], $robots['follow'], $robots['archive'] );
	}
	return $robots;
}, 50 );

/**
 * Layer 2: Belt-and-suspenders — emit an explicit <meta name="robots"> tag in wp_head.
 * Crawlers honor the strictest combined directives if multiple robots tags exist.
 */
add_action( 'wp_head', function() {
	if ( is_singular( 'page' ) && is_page( 'quote-request-v4-internal' ) ) {
		echo '<meta name="robots" content="noindex,nofollow,noarchive,nosnippet" />' . "\n";
	}
}, 1 );

/**
 * Layer 3: HTTP X-Robots-Tag header — catches HEAD requests and cached pages.
 */
add_action( 'template_redirect', function() {
	if ( is_singular( 'page' ) && is_page( 'quote-request-v4-internal' ) ) {
		if ( ! headers_sent() ) {
			header( 'X-Robots-Tag: noindex, nofollow, noarchive, nosnippet' );
		}
	}
} );