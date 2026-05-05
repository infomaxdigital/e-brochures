<?php 
/*Template Name: Thank You Custom */
get_header();
?>
<section class="s-benifit-hero pt-60 pb-60">
        <div class="container">
            <div class="row">
                <div class="col-md-6 text-col">
                    <div class="text-wrapper">
                        <h1><?php echo get_field('custom_bro_section_title'); ?></h1>
                        <?php echo get_field('custom_bro_section_description'); ?>
                    </div>
                </div>
                <div class="col-md-6 img-col">
                    <div class="img-wrapper text-center">
                        <?php 
                            $custom_bro_section_image = get_field('custom_bro_section_image');
                        ?>
                        <img src="<?php echo $custom_bro_section_image['url']; ?>" alt="<?php echo $custom_bro_section_image['alt']; ?>" class="img-fluid">
                    </div>
                </div>
            </div>
             <div class="row form-row">
                <div class="col-md-12">
                    <div class="form-wrapper mt-5 pt-3">
                        <?php echo do_shortcode(get_field('custom_bro_form_shortcode')); ?>
                        <div class="required-mark-text">
                            <p><?php echo get_field('custom_bro_required_mark_text'); ?></p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
<?php get_footer(); ?>