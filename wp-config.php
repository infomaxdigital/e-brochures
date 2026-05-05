<?php
/**
 * The base configuration for WordPress
 *
 * The wp-config.php creation script uses this file during the installation.
 * You don't have to use the website, you can copy this file to "wp-config.php"
 * and fill in the values.
 *
 * This file contains the following configurations:
 *
 * * Database settings
 * * Secret keys
 * * Database table prefix
 * * ABSPATH
 *
 * @link https://developer.wordpress.org/advanced-administration/wordpress/wp-config/
 *
 * @package WordPress
 */

// ** Database settings - You can get this info from your web host ** //
/** The name of the database for WordPress */
define( 'DB_NAME', 'ebrochure_2026' );

/** Database username */
define( 'DB_USER', 'ebrochure_2026' );

/** Database password */
define( 'DB_PASSWORD', '13rf0msm583' );

/** Database hostname */
define( 'DB_HOST', 'mariadb-au2.nexusdigital.net.au' );

/** Database charset to use in creating database tables. */
define( 'DB_CHARSET', 'utf8' );

/** The database collate type. Don't change this if in doubt. */
define( 'DB_COLLATE', '' );


define('ALLOW_UNFILTERED_UPLOADS', true);  

/**#@+
 * Authentication unique keys and salts.
 *
 * Change these to different unique phrases! You can generate these using
 * the {@link https://api.wordpress.org/secret-key/1.1/salt/ WordPress.org secret-key service}.
 *
 * You can change these at any point in time to invalidate all existing cookies.
 * This will force all users to have to log in again.
 *
 * @since 2.6.0
 */
define( 'AUTH_KEY',         ',OM{Gsbid-)8S/S|<$&JSUa>.{{Jw!^11q0wP~6FV0E:H@DM,A},Y5wzm1` V.ie' );
define( 'SECURE_AUTH_KEY',  'E?!X|t2@p7[K|@^uqu?xeOxjBM?Ij?H7<8w-0CPlC=sp~^2yVzG !7.?`:fPZb#?' );
define( 'LOGGED_IN_KEY',    '=*x|/U1c==b04nS@Z}UqP^.|n-7&3-zU)y>o9q-Tb:n-=/ODU*c!&m|0n36w;JMu' );
define( 'NONCE_KEY',        '!r.E1h]BlNhZVe!BohM4HkbjpYB!+axQul9yDK|y= ZnXBfR-rY-<q[7[(EUy.zW' );
define( 'AUTH_SALT',        '{HK6sW|#q(g&Hj{^+3unWQ81OHg@zTX)S<wLP+U9n#vJiba780+:0)aR6I+zj9h=' );
define( 'SECURE_AUTH_SALT', ';/E9J&P9=|/U/}THA?US>/&-V3q^Ej1J8V lGVz%IFe~N&+AY[0yB*ew.#%4},-E' );
define( 'LOGGED_IN_SALT',   'IC]*@q[Zg?Cu4E%=h9YcnW-%&t$IG`=X<%L/6vA=OE>;`SXRDj*7,W&l}+OrKsbc' );
define( 'NONCE_SALT',       '@Ok)6=dgO/L~keXKpOij^j)bM{Y1-X7*y#Q1K6.`?}+pfxX%H,ff;Dz1{H% u^w%' );

/**#@-*/

/**
 * WordPress database table prefix.
 *
 * You can have multiple installations in one database if you give each
 * a unique prefix. Only numbers, letters, and underscores please!
 *
 * At the installation time, database tables are created with the specified prefix.
 * Changing this value after WordPress is installed will make your site think
 * it has not been installed.
 *
 * @link https://developer.wordpress.org/advanced-administration/wordpress/wp-config/#table-prefix
 */
$table_prefix = 'ebro_';

/**
 * For developers: WordPress debugging mode.
 *
 * Change this to true to enable the display of notices during development.
 * It is strongly recommended that plugin and theme developers use WP_DEBUG
 * in their development environments.
 *
 * For information on other constants that can be used for debugging,
 * visit the documentation.
 *
 * @link https://developer.wordpress.org/advanced-administration/debug/debug-wordpress/
 */
define( 'WP_DEBUG', false);

/* Add any custom values between this line and the "stop editing" line. */

/* Define the WordPress environment type if not already defined. */
if (!defined('WP_ENVIRONMENT_TYPE')) {
	define('WP_ENVIRONMENT_TYPE', 'production');
}

/* Set HTTPS on if the environment is production and HTTPS is forwarded. */
if (WP_ENVIRONMENT_TYPE === 'production' && isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https') {
	$_SERVER['HTTPS'] = 'on';
}

/* Define WP_DEBUG if not already defined. */
if (!defined('WP_DEBUG')) {
	define('WP_DEBUG', false);
}

/* Define the filesystem method if not already defined. */
if (!defined('FS_METHOD')) {
	define('FS_METHOD', 'direct');
}

/* WP-Optimize Cache */
if (!defined('WP_CACHE')) {
	define('WP_CACHE', true);
}

/* Disable the Plugin and Theme Editor */
if (!defined('DISALLOW_FILE_EDIT')) {
	define('DISALLOW_FILE_EDIT', true);
}

/* Disable Plugin and Theme Update and Installation */
if (!defined('DISALLOW_FILE_MODS')) {
	//define('DISALLOW_FILE_MODS', true);
}

/* Disable all core updates */
if (!defined('WP_AUTO_UPDATE_CORE')) {
	define('WP_AUTO_UPDATE_CORE', false);
}

/* Limit Post Revisions */
if (!defined('WP_POST_REVISIONS')) {
	define('WP_POST_REVISIONS', 5);
}

/* Enable Media Trash */
if (!defined('MEDIA_TRASH')) {
	define('MEDIA_TRASH', true);
}

/* Set Trash Days */
if (!defined('EMPTY_TRASH_DAYS')) {
	define('EMPTY_TRASH_DAYS', 7);
}

/* CSS Compression */
if (!defined('COMPRESS_CSS')) {
	define('COMPRESS_CSS', true);
}

/* Scripts Compression */
if (!defined('COMPRESS_SCRIPTS')) {
	define('COMPRESS_SCRIPTS', true);
}

/* Concatenate Scripts */
if (!defined('CONCATENATE_SCRIPTS')) {
	define('CONCATENATE_SCRIPTS', true);
}

/* Enforce Gzip Compression */
if (!defined('ENFORCE_GZIP')) {
	define('ENFORCE_GZIP', true);
}

/* Cleanup Image Edits */
if (!defined('IMAGE_EDIT_OVERWRITE')) {
	define('IMAGE_EDIT_OVERWRITE', true);
}

/* Override default file permissions */
if (!defined('FS_CHMOD_DIR')) {
	define('FS_CHMOD_DIR', (0755 & ~umask()));
}

if (!defined('FS_CHMOD_FILE')) {
	define('FS_CHMOD_FILE', (0644 & ~umask()));
}

/* Enable SVG file upload */
if (!defined('ALLOW_UNFILTERED_UPLOADS')) {
	define('ALLOW_UNFILTERED_UPLOADS', true);
}

/* Force SSL */
if (!defined('FORCE_SSL_LOGIN')) {
	define('FORCE_SSL_LOGIN', true);
}

if (!defined('FORCE_SSL_ADMIN')) {
	define('FORCE_SSL_ADMIN', true);
}
/* That's all, stop editing! Happy publishing. */

/** Absolute path to the WordPress directory. */
if ( ! defined( 'ABSPATH' ) ) {
	define( 'ABSPATH', __DIR__ . '/' );
}

/** Sets up WordPress vars and included files. */
require_once ABSPATH . 'wp-settings.php';
?>