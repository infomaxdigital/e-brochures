<?php
/**
 * The template for displaying the footer
 *
 * Contains the closing of the #content div and all content after.
 *
 * @link https://developer.wordpress.org/themes/basics/template-files/#template-partials
 *
 * @package WordPress
 * @subpackage Twenty_Seventeen
 * @since Twenty Seventeen 1.0
 * @version 1.2
 */

?>

		</div><!-- #content -->

		<footer class="custom-footer">
            <?php $footer_logo = get_field('footer_logo','option'); ?>
            <?php $footer_mmr_logo = get_field('footer_mmr_logo','option'); ?>
        <div class="container">
            <div class="row">
                <div class="col-md-6">
                    <div class="footer-logo">
                        <a class="navbar-brand" href="<?php echo get_site_url(); ?>"><img src="<?php echo $footer_logo['url']; ?>" alt="<?php echo $footer_logo['alt']; ?>"></a>
                    </div>
                    <div class="footer-develop-by">
                        <p class="mb-2"><?php echo get_field('footer_power_by_title','option'); ?></p>
                        <a href="<?php echo get_field('footer_mmr_logo_link','option'); ?>" target="_blank"><img src="<?php echo $footer_mmr_logo['url']; ?>" alt="<?php echo $footer_mmr_logo['alt']; ?>"></a>
                        <p class="copyright mb-0"><?php echo get_field('footer_copyrights','option'); ?></p>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="footer-social text-right">
                        <h3><?php echo get_field('footer_social_media_title','option'); ?></h3>
                        <?php while( have_rows('footer_social_media_list','option') ): the_row(); ?>
                        <a href="<?php echo get_sub_field('social_media_link'); ?>" target="_blank"><?php echo get_sub_field('social_media_icon'); ?></a>
                        <?php endwhile; ?>
                        
                    </div>
                    <div class="footer-address">
                        <?php echo get_field('footer_address','option'); ?>
                    </div>
                    <div class="footer-menu">
                        <?php
wp_nav_menu(array(
  'theme_location' => 'main-menu', // registered in functions.php
  'container' => false,            // no div wrapper
  'menu_class' => '',              // no class on <ul>
  'items_wrap' => '<ul>%3$s</ul>', // clean <ul><li><a></a></li></ul>
  'fallback_cb' => false           // don't output anything if no menu assigned
));
?>
                    </div>
                </div>
            </div>
 
        </div>
    </footer>
	</div><!-- .site-content-contain -->
</div><!-- #page -->
<?php wp_footer(); ?>

</body>
</html>
