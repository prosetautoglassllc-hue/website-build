
// =============================================================================
// QF3 ASSET HELPER — uploads 24 vehicle selection PNGs to WP media library
// Idempotent: checks if attachment exists before uploading
// =============================================================================

function qf3_ensure_card_assets() {
	$src_dir = 'C:/Users/benkn/projects/proset-website-rebuild/assets/vehicle-selection/cards';
	if ( ! is_dir( $src_dir ) ) {
		err( "qf3 source dir not found: {$src_dir}" );
		return [];
	}

	$vehicles = [ 'sedan', 'suv', 'pickup', 'cargo-van', 'box-truck', 'semi-truck' ];
	$views    = [ 'windshield', 'side-window', 'rear-window' ];

	$upload     = wp_upload_dir();
	$target_rel = '/quote/cards';
	$target_dir = $upload['basedir'] . $target_rel;
	$target_url = $upload['baseurl'] . $target_rel . '/';

	if ( ! is_dir( $target_dir ) ) {
		wp_mkdir_p( $target_dir );
	}

	$ids = [];
	$uploaded = 0;
	$found = 0;

	foreach ( $vehicles as $v ) {
		$ids[ $v . '-thumb' ] = qf3_upload_one( $src_dir, $target_dir, $target_url, "{$v}-thumb.png", $uploaded, $found );
		foreach ( $views as $view ) {
			$key = "{$v}-{$view}";
			$ids[ $key ] = qf3_upload_one( $src_dir, $target_dir, $target_url, "{$v}-{$view}.png", $uploaded, $found );
		}
	}

	out( "✓ qf3 assets: {$found} already-present, {$uploaded} newly-uploaded" );
	return $ids;
}

function qf3_upload_one( $src_dir, $target_dir, $target_url, $filename, &$uploaded, &$found ) {
	$src    = $src_dir . '/' . $filename;
	$target = $target_dir . '/' . $filename;
	$url    = $target_url . $filename;

	if ( ! file_exists( $src ) ) {
		err( "qf3 source missing: {$src}" );
		return 0;
	}

	// Robust idempotency check: query _wp_attached_file meta directly.
	// attachment_url_to_postid() is unreliable (slow LIKE on guid, breaks on URL changes).
	global $wpdb;
	$relative = 'quote/cards/' . $filename;
	$existing_id = (int) $wpdb->get_var( $wpdb->prepare(
		"SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = '_wp_attached_file' AND meta_value = %s LIMIT 1",
		$relative
	) );
	if ( $existing_id ) {
		$found++;
		return $existing_id;
	}

	if ( ! file_exists( $target ) ) {
		if ( ! copy( $src, $target ) ) {
			err( "qf3 copy failed: {$src} → {$target}" );
			return 0;
		}
	}

	$wp_ft = wp_check_filetype( $filename, null );
	$attachment = [
		'guid'           => $url,
		'post_mime_type' => $wp_ft['type'],
		'post_title'     => preg_replace( '/\.[^.]+$/', '', $filename ),
		'post_content'   => '',
		'post_status'    => 'inherit',
	];
	$attach_id = wp_insert_attachment( $attachment, $target );
	require_once ABSPATH . 'wp-admin/includes/image.php';
	$meta = wp_generate_attachment_metadata( $attach_id, $target );
	wp_update_attachment_metadata( $attach_id, $meta );

	$uploaded++;
	return $attach_id;
}
