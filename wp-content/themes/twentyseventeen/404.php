<?php
/**
 * The template for displaying 404 pages (not found)
 *
 * @link https://codex.wordpress.org/Creating_an_Error_404_Page
 *
 * @package WordPress
 * @subpackage Twenty_Seventeen
 * @since Twenty Seventeen 1.0
 * @version 1.0
 */

get_header(); ?>

<div class="wrap">
	<div id="primary" class="content-area page-not-found py-5">
		<main id="main" class="site-main">
			<div class="container">
				<div class="col-md-12">
					<div class="text-wrapper text-center">
						<h1>404</h1>
						<p>Sorry, the page you are looking for doesn’t exist or may have been moved.</p>
						<div class="btn-section mt-5">
                            <a href="<?php echo get_home_url(); ?>" class="btn-primary">GO TO HOMEPAGE <img src="<?php echo get_template_directory_uri(); ?>/assets/images/arrow_outward.svg"></a>
                        </div>
					</div>
				</div>
			</div>
		</main><!-- #main -->
	</div><!-- #primary -->
</div><!-- .wrap -->

<?php
get_footer();
